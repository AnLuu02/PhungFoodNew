import { Prisma } from '@prisma/client';
import {
  OPENING_HOUR_DETAIL_SELECT,
  OPENING_HOUR_OPTION_SELECT,
  OPENING_HOUR_SAFE_SELECT
} from './opening-hours.select';

export type OpeningHourOption = Prisma.OpeningHourGetPayload<{ select: typeof OPENING_HOUR_OPTION_SELECT }>;
export type OpeningHourSafe = Prisma.OpeningHourGetPayload<{ select: typeof OPENING_HOUR_SAFE_SELECT }>;
export type OpeningHourDetail = Prisma.OpeningHourGetPayload<{ select: typeof OPENING_HOUR_DETAIL_SELECT }>;
