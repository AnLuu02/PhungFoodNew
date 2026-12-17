import type { Prisma } from '@prisma/client';
import { PRODUCT_DETAIL_SELECT, PRODUCT_OPTION_SELECT, PRODUCT_SAFE_SELECT } from '../product';

export const FAVOURITE_FOOD_OPTION_SELECT = {
  id: true,
  product: { select: PRODUCT_OPTION_SELECT },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      avatarImage: { select: { id: true, url: true, altText: true, publicId: true } }
    }
  }
} satisfies Prisma.FavouriteFoodSelect;

export const FAVOURITE_FOOD_SAFE_SELECT = {
  ...FAVOURITE_FOOD_OPTION_SELECT,
  product: { select: PRODUCT_SAFE_SELECT },
  createdAt: true
} satisfies Prisma.FavouriteFoodSelect;

export const FAVOURITE_FOOD_DETAIL_SELECT = {
  ...FAVOURITE_FOOD_SAFE_SELECT,
  product: { select: PRODUCT_DETAIL_SELECT },
  updatedAt: true
} satisfies Prisma.FavouriteFoodSelect;
