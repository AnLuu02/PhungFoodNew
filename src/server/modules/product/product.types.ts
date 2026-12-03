import { Prisma } from '@prisma/client';
import { PRODUCT_DETAIL_SELECT, PRODUCT_OPTION_SELECT, PRODUCT_SAFE_SELECT } from './product.select';

export type ProductOption = Prisma.ProductGetPayload<{ select: typeof PRODUCT_OPTION_SELECT }>;
export type ProductSafe = Prisma.ProductGetPayload<{ select: typeof PRODUCT_SAFE_SELECT }>;
export type ProductDetail = Prisma.ProductGetPayload<{ select: typeof PRODUCT_DETAIL_SELECT }>;
