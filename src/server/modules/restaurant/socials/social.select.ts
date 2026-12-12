import { Prisma } from '@prisma/client';

export const SOCIAL_OPTION_SELECT = {
  id: true,
  platform: true,
  label: true,
  icon: true,
  isActive: true
} satisfies Prisma.SocialSelect;

export const SOCIAL_SAFE_SELECT = {
  ...SOCIAL_OPTION_SELECT,
  value: true,
  pattern: true,
  restaurantId: true,
  createdAt: true,
  updatedAt: true,
  restaurant: {
    select: {
      id: true,
      name: true
    }
  }
} satisfies Prisma.SocialSelect;

export const SOCIAL_DETAIL_SELECT = {
  ...SOCIAL_SAFE_SELECT
} satisfies Prisma.SocialSelect;
