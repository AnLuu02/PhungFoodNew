import {
  carouselSettingsSchema,
  gridSettingsSchema,
  heroSplitSettingsSchema,
  mixSettingsSchema,
  singleBannerSettingsSchema
} from '~/shared';

export const SECTION_SETTINGS_DEFAULTS = {
  SINGLE_BANNER: singleBannerSettingsSchema.parse({}),
  CAROUSEL: carouselSettingsSchema.parse({}),
  GRID: gridSettingsSchema.parse({}),
  MIX: mixSettingsSchema.parse({}),
  HERO_SPLIT: heroSplitSettingsSchema.parse({})
} as const;

export type SectionSettingsMap = {
  SINGLE_BANNER: typeof SECTION_SETTINGS_DEFAULTS.SINGLE_BANNER;
  CAROUSEL: typeof SECTION_SETTINGS_DEFAULTS.CAROUSEL;
  GRID: typeof SECTION_SETTINGS_DEFAULTS.GRID;
  MIX: typeof SECTION_SETTINGS_DEFAULTS.MIX;
  HERO_SPLIT: typeof SECTION_SETTINGS_DEFAULTS.HERO_SPLIT;
};
