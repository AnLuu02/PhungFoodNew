import { Prisma } from '@prisma/client';

export const OPENING_HOUR_OPTION_SELECT = {
  id: true,
  dayOfWeek: true,
  viNameDay: true,
  openTime: true,
  closeTime: true,
  isClosed: true
} satisfies Prisma.OpeningHourSelect;

export const OPENING_HOUR_SAFE_SELECT = {
  ...OPENING_HOUR_OPTION_SELECT,
  restaurantId: true,
  createdAt: true,
  updatedAt: true,
  restaurant: {
    select: {
      id: true,
      name: true
    }
  }
} satisfies Prisma.OpeningHourSelect;

export const OPENING_HOUR_DETAIL_SELECT = {
  ...OPENING_HOUR_SAFE_SELECT
} satisfies Prisma.OpeningHourSelect;
