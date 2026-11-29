import { Prisma } from '@prisma/client';
import {
  SUB_CATEGORY_DETAIL_SELECT,
  SUB_CATEGORY_OPTION_SELECT,
  SUB_CATEGORY_SAFE_SELECT
} from './sub-category.select';

export type SubCategorySafe = Prisma.SubCategoryGetPayload<{ select: typeof SUB_CATEGORY_SAFE_SELECT }>;
export type SubCategoryDetail = Prisma.SubCategoryGetPayload<{ select: typeof SUB_CATEGORY_DETAIL_SELECT }>;
export type SubCategoryOption = Prisma.SubCategoryGetPayload<{ select: typeof SUB_CATEGORY_OPTION_SELECT }>;
