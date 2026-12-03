import { Prisma } from '@prisma/client';
import { RouterOutputs } from '~/shared';
import {
  FAVOURITE_FOOD_DETAIL_SELECT,
  FAVOURITE_FOOD_OPTION_SELECT,
  FAVOURITE_FOOD_SAFE_SELECT
} from './favourite-food.select';

export type GetFilterFavouriteFood = RouterOutputs['FavouriteFood']['getFilter'];

export type FavouriteFoodOption = Prisma.FavouriteFoodGetPayload<{ select: typeof FAVOURITE_FOOD_OPTION_SELECT }>;
export type FavouriteFoodSafe = Prisma.FavouriteFoodGetPayload<{ select: typeof FAVOURITE_FOOD_SAFE_SELECT }>;
export type FavouriteFoodDetail = Prisma.FavouriteFoodGetPayload<{ select: typeof FAVOURITE_FOOD_DETAIL_SELECT }>;
