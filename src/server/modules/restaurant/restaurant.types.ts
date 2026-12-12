import { Prisma } from '@prisma/client';
import { RESTAURANT_DETAIL_SELECT, RESTAURANT_OPTION_SELECT, RESTAURANT_SAFE_SELECT } from './restaurant.select';

export type RestaurantOption = Prisma.RestaurantGetPayload<{ select: typeof RESTAURANT_OPTION_SELECT }>;
export type RestaurantSafe = Prisma.RestaurantGetPayload<{ select: typeof RESTAURANT_SAFE_SELECT }>;
export type RestaurantDetail = Prisma.RestaurantGetPayload<{ select: typeof RESTAURANT_DETAIL_SELECT }>;
