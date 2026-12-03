import { z } from 'zod';
import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { baseMaterialSchema } from '~/shared/schema/material.schema';
import { listMaterialInputSchema } from './material.schema';
import {
  createManyMaterialService,
  deleteMaterialService,
  getMaterialByIdOrTag,
  listMaterialService,
  upsertMaterialService
} from './material.service';

const adminMaterialRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, byCategory] = await ctx.db.$transaction([
      ctx.db.material.count(),
      ctx.db.material.groupBy({
        by: ['category'],
        orderBy: { category: 'asc' },
        _count: { _all: true }
      })
    ]);
    return {
      total,
      byCategory: byCategory.map(bc => ({
        category: bc.category,
        count: bc._count && typeof bc._count === 'object' ? (bc._count?._all ?? 0) : 0
      }))
    };
  })
});

export const materialRouter = createTRPCRouter({
  admin: adminMaterialRouter,

  list: publicProcedure
    .input(listMaterialInputSchema)
    .query(async ({ ctx, input }) => await listMaterialService(ctx.db, input)),
  createMany: publicProcedure
    .input(
      z.object({
        data: z.array(baseMaterialSchema)
      })
    )
    .mutation(async ({ ctx, input }) => await createManyMaterialService(ctx.db, input)),

  delete: publicProcedure
    .use(requirePermission('delete:material'))
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await deleteMaterialService(ctx.db, input)),

  getByIdOrTag: publicProcedure
    .input(
      z.object({
        key: z.string(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getMaterialByIdOrTag(ctx.db, input)),

  upsert: publicProcedure
    .use(requirePermission('update:material'))
    .use(requirePermission('create:material'))
    .use(activityLogger)
    .input(baseMaterialSchema)
    .mutation(async ({ ctx, input }) => await upsertMaterialService(ctx.db, input))
});
