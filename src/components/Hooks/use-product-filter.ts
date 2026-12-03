import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { buildSortStandard } from '~/lib/helpers/builders/build-sort-standard';
import { DirectProductSortField } from '~/server/modules/product';
import { getProductQueryInput } from '~/server/modules/product/helpers';
const parseSearchParams = (searchParams: URLSearchParams, arrayKeys: string[] = []): Record<string, unknown> => {
  const obj: Record<string, unknown> = {};

  searchParams.forEach((rawValue, key) => {
    let value: unknown = rawValue;
    if ((rawValue.startsWith('{') && rawValue.endsWith('}')) || (rawValue.startsWith('[') && rawValue.endsWith(']'))) {
      try {
        value = JSON.parse(rawValue);
      } catch {
        value = rawValue;
      }
    }

    const nestedMatch = key.match(/^([^\.\[\]]+)[\.\[]([^\.\[\]]+)\]?$/);
    if (nestedMatch) {
      const [, parentKey, childKey] = nestedMatch;

      if (parentKey) {
        const currentParent =
          parentKey && typeof obj[parentKey] === 'object' && obj[parentKey] !== null
            ? (obj[parentKey] as Record<string, unknown>)
            : {};

        obj[parentKey] = {
          ...currentParent,
          ...(childKey ? { [childKey]: value } : {})
        };
      }
      return;
    }

    if (obj[key] !== undefined) {
      obj[key] = Array.isArray(obj[key]) ? [...(obj[key] as unknown[]), value] : [obj[key], value];
    } else if (arrayKeys.includes(key)) {
      obj[key] = Array.isArray(value) ? value : [value];
    } else {
      obj[key] = value;
    }
  });

  return obj;
};

export const useProductSearchParams = () => {
  const searchParams = useSearchParams();
  return useMemo(() => {
    const raw = parseSearchParams(searchParams, ['sort', 'nguyen-lieu']);
    const sortObj = buildSortStandard<DirectProductSortField>(raw?.['sort'] as string | string[] | undefined);
    return getProductQueryInput({ ...raw, sort: sortObj });
  }, [searchParams.toString()]);
};
