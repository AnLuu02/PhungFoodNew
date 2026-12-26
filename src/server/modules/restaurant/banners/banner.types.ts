import { Prisma } from '@prisma/client';
import {
  BANNER_SECTION_DETAIL_SELECT,
  BANNER_SECTION_OPTION_SELECT,
  BANNER_SECTION_SAFE_SELECT
} from './banner.select';

export type BannerSectionOption = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_OPTION_SELECT }>;
export type BannerSectionSafe = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_SAFE_SELECT }>;
export type BannerSectionDetail = Prisma.BannerSectionGetPayload<{ select: typeof BANNER_SECTION_DETAIL_SELECT }>;
