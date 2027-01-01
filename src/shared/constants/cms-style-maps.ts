import { CmsStyle } from '../schema';

export const CMS_PADDING_Y_CLASS: Record<CmsStyle['paddingY'], string> = {
  none: 'py-0',
  sm: 'py-6 md:py-8',
  md: 'py-10 md:py-14',
  lg: 'py-14 md:py-20',
  xl: 'py-20 md:py-28'
};

export const CMS_CONTAINER_CLASS: Record<CmsStyle['containerWidth'], string> = {
  narrow: 'max-w-4xl mx-auto px-4',
  normal: 'max-w-6xl mx-auto px-4',
  wide: 'max-w-7xl mx-auto px-4',
  full: 'w-full px-4 md:px-8'
};

export const CMS_RADIUS_CLASS: Record<CmsStyle['borderRadius'], string> = {
  none: 'rounded-none',
  sm: 'rounded-md',
  md: 'rounded-xl',
  lg: 'rounded-2xl'
};
