import { z } from 'zod';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';

import { activityLogger, createTRPCRouter, publicProcedure, requirePermission } from '~/server/api/trpc';
import { SUBCATEGORY_KEY } from '~/shared/constants/redis-keys';
import { subCategoryInputSchema } from '~/shared/schema/subCategory.schema';
import { listSubCategoryInputSchema } from './sub-category.schema';
import {
  deleteSubCategoryService,
  getByIdOrTagService,
  listDetailSubCategoryService,
  listSafeSubCategoryService,
  upsertSubCategoryService
} from './sub-category.service';

export const subCategoryRouter = createTRPCRouter({
  listSafe: publicProcedure
    .input(listSubCategoryInputSchema)
    .query(async ({ ctx, input }) => await listSafeSubCategoryService(ctx.db, input)),

  listDetail: publicProcedure
    .input(listSubCategoryInputSchema)
    .query(
      async ({ ctx, input }) =>
        await withRedisCache(
          SUBCATEGORY_KEY.listDetail,
          () => listDetailSubCategoryService(ctx.db, input),
          60 * 60 * 24
        )
    ),

  delete: publicProcedure
    .use(requirePermission('delete:subCategory'))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteSubCategoryService(ctx.db, input)),

  getByIdOrTag: publicProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => await getByIdOrTagService(ctx.db, input)),

  upsert: publicProcedure
    .use(requirePermission('update:subCategory'))
    .use(requirePermission('create:subCategory'))
    .use(activityLogger)
    .input(subCategoryInputSchema)
    .mutation(async ({ ctx, input }) => await upsertSubCategoryService(ctx.db, input))
});
