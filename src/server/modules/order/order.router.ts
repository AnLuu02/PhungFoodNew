import { Prisma } from '@prisma/client';
import { z } from 'zod';

import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { baseOrderSchema } from '~/shared/schema/order.schema';
import { listOrderInputSchema } from './order.schema';
import {
  deleteOrderService,
  getOrderById,
  listOrderService,
  updateOrderService,
  upsertOrderService
} from './order.service';

const adminOrderRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, byStatus] = await ctx.db.$transaction([
      ctx.db.order.count(),
      ctx.db.order.groupBy({
        by: ['status'],
        orderBy: { status: 'asc' },
        _count: { _all: true }
      })
    ]);

    return {
      total,
      byStatus: byStatus.map(bs => ({
        status: bs.status,
        count: bs._count && typeof bs._count === 'object' ? (bs._count?._all ?? 0) : 0
      }))
    };
  })
});

export const orderRouter = createTRPCRouter({
  admin: adminOrderRouter,

  list: protectedProcedure
    .input(listOrderInputSchema)
    .query(async ({ ctx, input }) => await listOrderService(ctx.db, input, ctx?.session?.user?.id)),

  upsert: publicProcedure
    .use(activityLogger)
    .input(baseOrderSchema)
    .mutation(async ({ ctx, input }) => await upsertOrderService(ctx.db, input)),
  update: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        where: z.custom<Prisma.OrderWhereUniqueInput>(),
        data: z.custom<Prisma.OrderUpdateInput>()
      })
    )
    .mutation(async ({ ctx, input }) => await updateOrderService(ctx.db, input)),
  delete: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await deleteOrderService(ctx.db, input)),

  getById: publicProcedure
    .input(
      z.object({
        id: z.string(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getOrderById(ctx.db, input))
});
