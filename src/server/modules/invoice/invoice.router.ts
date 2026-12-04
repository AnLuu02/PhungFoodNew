import { z } from 'zod';
import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { baseInvoiceSchema } from '~/shared/schema/invoice.schema';
import { listInvoiceInputSchema } from './invoice.schema';
import { deleteInvoiceService, getInvoiceByKey, listInvoiceService, upsertInvoiceService } from './invoice.service';

const adminInvoiceRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, byStatus, byCurrency] = await ctx.db.$transaction([
      ctx.db.invoice.count(),
      ctx.db.invoice.groupBy({
        by: ['status'],
        orderBy: { status: 'asc' },
        _count: { _all: true }
      }),
      ctx.db.invoice.groupBy({
        by: ['currency'],
        orderBy: { currency: 'asc' },
        _count: { _all: true }
      })
    ]);

    return {
      total,
      byStatus: byStatus.map(bs => ({
        status: bs.status,
        count: bs._count && typeof bs._count === 'object' ? (bs._count?._all ?? 0) : 0
      })),
      byCurrency: byCurrency.map(bs => ({
        currency: bs.currency,
        count: bs._count && typeof bs._count === 'object' ? (bs._count?._all ?? 0) : 0
      }))
    };
  })
});

export const invoiceRouter = createTRPCRouter({
  admin: adminInvoiceRouter,

  list: publicProcedure
    .input(listInvoiceInputSchema)
    .query(async ({ ctx, input }) => await listInvoiceService(ctx.db, input)),

  delete: protectedProcedure
    .use(requirePermission('delete:invoice'))
    .use(activityLogger)
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await deleteInvoiceService(ctx.db, input)),

  getByKey: publicProcedure
    .input(
      z.object({
        key: z.string(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getInvoiceByKey(ctx.db, input)),

  upsert: publicProcedure
    .use(requirePermission('update:invoice'))
    .use(requirePermission('create:invoice'))
    .use(activityLogger)
    .input(baseInvoiceSchema)
    .mutation(async ({ ctx, input }) => await upsertInvoiceService(ctx.db, input))
});
