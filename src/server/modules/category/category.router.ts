import { z } from 'zod';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { CATEGORY_KEY } from '~/shared/constants/redis-keys';
import { baseCategorySchema } from '~/shared/schema/category.schema';
import { listCategoryInputSchema } from './category.schema';
import {
  adminGetCategorySummaryService,
  createManyCategoryService,
  deleteCategoryService,
  getByIdOrTag,
  listCategoryDetailService,
  listCategoryService,
  upsertCategoryService
} from './category.service';

const adminCategoryRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => await adminGetCategorySummaryService(ctx.db))
});

export const categoryRouter = createTRPCRouter({
  admin: adminCategoryRouter,

  listSafe: publicProcedure
    .input(listCategoryInputSchema)
    .query(async ({ ctx, input }) => await listCategoryService(ctx.db, input, ctx.session)),

  listDetail: publicProcedure
    .input(listCategoryInputSchema)
    .query(
      async ({ ctx, input }) =>
        await withRedisCache(
          CATEGORY_KEY.listDetail,
          () => listCategoryDetailService(ctx.db, input, ctx.session),
          60 * 60 * 24
        )
    ),

  delete: protectedProcedure
    .use(requirePermission('delete:category'))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteCategoryService(ctx.db, input)),

  getByIdOrTag: publicProcedure.input(z.string()).query(async ({ ctx, input }) => await getByIdOrTag(ctx.db, input)),

  createMany: publicProcedure
    .use(requirePermission('create:category'))
    .input(
      z.object({
        data: z.array(baseCategorySchema)
      })
    )
    .mutation(async ({ ctx, input }) => await createManyCategoryService(ctx.db, input)),
  upsert: protectedProcedure
    .use(requirePermission('update:category'))
    .use(requirePermission('create:category'))
    .use(activityLogger)
    .input(baseCategorySchema)
    .mutation(async ({ ctx, input }) => await upsertCategoryService(ctx.db, input))
});
