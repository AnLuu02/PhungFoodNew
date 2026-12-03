import { Prisma } from '@prisma/client';
import { CATEGORY_DETAIL_SELECT, CATEGORY_OPTION_SELECT, CATEGORY_SAFE_SELECT } from './category.select';

export type CategorySafe = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_SAFE_SELECT }>;
export type CategoryDetail = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_DETAIL_SELECT }>;
export type CategoryOption = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_OPTION_SELECT }>;

export type CategoryProps = {
  init: CategoryDetail;
  priorityCategories: CategoryDetail[];
};
