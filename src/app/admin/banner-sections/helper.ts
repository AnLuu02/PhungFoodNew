import { BannerSectionFormValues, BannerSectionItemFormValues } from '~/shared';

export function hasDirtyField(dirtyObj: unknown): boolean {
  if (!dirtyObj) return false;

  if (typeof dirtyObj === 'boolean') {
    return dirtyObj;
  }

  if (typeof dirtyObj === 'object') {
    return Object.values(dirtyObj).some(value => hasDirtyField(value));
  }

  return false;
}
export function cloneBannerItem(item: BannerSectionItemFormValues): BannerSectionItemFormValues {
  try {
    return structuredClone(item);
  } catch {
    return {
      ...item,
      thumbnailFormValue: item.thumbnailFormValue ? { ...item.thumbnailFormValue } : item.thumbnailFormValue
    };
  }
}

export function cloneBannerSection(banner: BannerSectionFormValues): BannerSectionFormValues {
  try {
    return structuredClone(banner);
  } catch {
    return {
      ...banner,
      items: banner.items.map(item => ({
        ...item,
        thumbnailFormValue: item.thumbnailFormValue ? { ...item.thumbnailFormValue } : item.thumbnailFormValue
      }))
    };
  }
}
