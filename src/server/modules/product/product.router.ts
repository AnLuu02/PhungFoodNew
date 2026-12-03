import { z } from 'zod';

import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { productFromDbSchema } from '~/shared/schema/product.schema';
import { productSearchParamSchema } from './product.schema';
import {
  getFilterProductService,
  getGroupedByCategoriesService,
  getProductByIdOrTagService,
  listInfiniteProductService,
  listProductService,
  softDeleteProductService,
  upsertProductService
} from './product.service';

const adminProductRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, active, purchased] = await ctx.db.$transaction([
      ctx.db.product.count(),
      ctx.db.product.count({ where: { isActive: true } }),
      ctx.db.product.aggregate({
        _sum: { soldQuantity: true }
      })
    ]);
    return { total, active, inactive: total - active, purchased: purchased._sum.soldQuantity ?? 0 };
  })
});

export const productRouter = createTRPCRouter({
  admin: adminProductRouter,

  list: publicProcedure
    .input(productSearchParamSchema)
    .query(async ({ ctx, input }) => await listProductService(ctx.db, input)),

  listInfiniteProduct: publicProcedure
    .input(productSearchParamSchema.extend({ cursor: z.any().optional() }))
    .query(async ({ ctx, input }) => await listInfiniteProductService(ctx.db, input)),

  getGroupedByCategories: publicProcedure
    .input(
      z.object({
        categoryIds: z.array(z.string()),
        limit: z.number().default(10)
      })
    )
    .query(async ({ ctx, input }) => await getGroupedByCategoriesService(ctx.db, input)),

  upsert: publicProcedure
    .use(requirePermission('update:product'))
    .use(requirePermission('create:product'))
    .use(activityLogger)
    .input(productFromDbSchema)
    .mutation(async ({ ctx, input }) => await upsertProductService(ctx.db, input)),

  softDelete: publicProcedure
    .use(requirePermission('delete:product'))
    .use(activityLogger)
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await softDeleteProductService(ctx.db, input)),

  getByIdOrTag: publicProcedure
    .input(
      z.object({
        key: z.string(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getProductByIdOrTagService(ctx.db, input, ctx.session)),

  getFilter: publicProcedure
    .input(
      z.object({
        keys: z.array(z.string()),
        s: z.string().optional(),
        excludes: z.array(z.string()).optional(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getFilterProductService(ctx.db, input, ctx.session))
});
