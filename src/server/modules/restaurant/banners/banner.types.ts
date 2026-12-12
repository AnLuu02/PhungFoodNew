import { Prisma } from '@prisma/client';
import { BANNER_DETAIL_SELECT, BANNER_OPTION_SELECT, BANNER_SAFE_SELECT } from './banner.select';

export type BannerOption = Prisma.BannerGetPayload<{ select: typeof BANNER_OPTION_SELECT }>;
export type BannerSafe = Prisma.BannerGetPayload<{ select: typeof BANNER_SAFE_SELECT }>;
export type BannerDetail = Prisma.BannerGetPayload<{ select: typeof BANNER_DETAIL_SELECT }>;
