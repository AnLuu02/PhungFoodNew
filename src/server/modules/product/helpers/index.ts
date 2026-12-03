import { productSearchParamSchema } from '../product.schema';

export function getProductQueryInput(rawParams: Record<string, unknown> = {}) {
  const parsed = productSearchParamSchema.safeParse(rawParams);
  const data = parsed.success ? parsed.data : productSearchParamSchema.parse({});

  const search = data.tag ?? data.search;
  return {
    page: data.page,
    limit: data.limit,
    sort: data.sort,
    view: data.view,
    status: data.status,
    'nguyen-lieu': data['nguyen-lieu'],
    ...(data.isAll ? { isAll: data.isAll } : {}),
    ...(data.excludes ? { excludes: data.excludes } : {}),
    ...(search !== undefined && search !== '' ? { search } : {}),
    ...(data['danh-muc'] !== undefined ? { 'danh-muc': data['danh-muc'] } : {}),
    ...(data['loai-san-pham'] !== undefined ? { 'loai-san-pham': data['loai-san-pham'] } : {}),
    ...(data.loai !== undefined ? { loai: data.loai } : {}),
    ...(data.price?.min !== undefined || data.price?.max !== undefined
      ? {
          price: {
            ...(data.price?.min !== undefined ? { min: data.price.min } : {}),
            ...(data.price?.max !== undefined ? { max: data.price.max } : {})
          }
        }
      : {}),
    ...(data.rating !== undefined ? { rating: data.rating } : {})
  };
}
