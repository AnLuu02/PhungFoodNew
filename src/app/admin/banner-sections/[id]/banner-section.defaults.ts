import { BannerSectionFormValues } from '~/shared';
import { SECTION_SETTINGS_DEFAULTS } from './settings';

export const DEFAULT_BANNER_SECTION: BannerSectionFormValues = {
  code: '',
  title: '',
  type: 'CAROUSEL',
  isActive: true,
  restaurantId: '',
  settings: SECTION_SETTINGS_DEFAULTS['CAROUSEL'],
  items: []
};
