type SortObject<T extends string> = { by: T; order: 'asc' | 'desc' };
const sortRegex = /[-.:+*](?=(?:asc|desc)$)/i;

export const buildSortStandard = <T extends string>(sort?: string | string[]): SortObject<T>[] => {
  if (!sort) return [];
  const sortArr = sort ? (Array.isArray(sort) ? sort : [sort]) : [];

  const sortObj: SortObject<T>[] = sortArr.flatMap(s => {
    const [by, order] = s.split(sortRegex);
    if (by && order) {
      return [{ by: by as T, order: order as 'asc' | 'desc' }];
    }
    return [];
  });

  return sortObj;
};
