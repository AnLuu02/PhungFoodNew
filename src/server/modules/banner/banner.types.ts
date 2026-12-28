import { Prisma } from '@prisma/client';
import z from 'zod';
import type {
  bannerContentSchema,
  bannerSettingsSchema,
  carouselSettingsSchema,
  gridSettingsSchema,
  heroSplitSettingsSchema,
  mixSettingsSchema,
  singleBannerSettingsSchema
} from './banner.schema';
import {
  BANNER_SECTION_DETAIL_SELECT,
  BANNER_SECTION_OPTION_SELECT,
  BANNER_SECTION_SAFE_SELECT
} from './banner.select';

export type BannerSectionViewModel =
  | (BannerSectionDetail & {
      type: 'SINGLE_BANNER';
      settings: SingleBannerSettings;
    })
  | (BannerSectionDetail & {
      type: 'CAROUSEL';
      settings: CarouselSettings;
    })
  | (BannerSectionDetail & {
      type: 'GRID';
      settings: GridSettings;
    })
  | (BannerSectionDetail & {
      type: 'MIX';
      settings: MixSettings;
    })
  | (BannerSectionDetail & {
      type: 'HERO_SPLIT';
      settings: HeroSplitSettings;
    });

export type BannerLayoutProps = {
  section: BannerSectionViewModel;
};

//from zod
export type BannerContent = z.infer<typeof bannerContentSchema>;

export type BannerSettings = z.infer<typeof bannerSettingsSchema>;

export type SingleBannerSettings = z.infer<typeof singleBannerSettingsSchema>;

export type CarouselSettings = z.infer<typeof carouselSettingsSchema>;

export type GridSettings = z.infer<typeof gridSettingsSchema>;

export type MixSettings = z.infer<typeof mixSettingsSchema>;

export type HeroSplitSettings = z.infer<typeof heroSplitSettingsSchema>;

export type BannerSectionOption = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_OPTION_SELECT }>;
export type BannerSectionSafe = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_SAFE_SELECT }>;
export type BannerSectionDetail = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_DETAIL_SELECT }>;
