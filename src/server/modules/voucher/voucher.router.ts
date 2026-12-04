import { Prisma } from '@prisma/client';
import { z } from 'zod';

import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { baseVoucherSchema } from '~/shared/schema/voucher.schema';
import { listVoucherInputSchema } from './voucher.schema';
import {
  adminGetVoucherSummaryService,
  createVoucherService,
  deleteVoucherService,
  getVoucherById,
  getVoucherForUserByUniqueService,
  getVoucherForUserService,
  listVoucherService,
  updateVoucherService
} from './voucher.service';

const adminVoucherRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => adminGetVoucherSummaryService(ctx.db))
});

export const voucherRouter = createTRPCRouter({
  admin: adminVoucherRouter,

  list: publicProcedure
    .input(listVoucherInputSchema)
    .query(async ({ ctx, input }) => await listVoucherService(ctx.db, input)),

  getVoucherForUser: publicProcedure
    .input(
      z.object({
        userId: z.string().optional(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getVoucherForUserService(ctx.db, input)),

  create: protectedProcedure
    .use(requirePermission('create:voucher'))
    .use(activityLogger)
    .input(baseVoucherSchema)
    .mutation(async ({ ctx, input }) => await createVoucherService(ctx.db, input)),
  delete: protectedProcedure
    .use(requirePermission('delete:voucher'))
    .use(activityLogger)
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await deleteVoucherService(ctx.db, input)),

  getById: publicProcedure
    .input(z.object({ id: z.string(), view: viewPreset1Schema }))
    .query(async ({ ctx, input }) => await getVoucherById(ctx.db, input)),

  getVoucherForUserByUnique: publicProcedure
    .input(
      z.object({
        userId: z.string().optional(),
        key: z.string(),
        totalOrderPrice: z.number().default(0)
      })
    )
    .query(async ({ ctx, input }) => await getVoucherForUserByUniqueService(ctx.db, input)),

  update: publicProcedure
    .use(requirePermission('update:voucher'))
    .use(activityLogger)
    .input(
      z.object({
        where: z.custom<Prisma.VoucherWhereUniqueInput>(),
        data: z.custom<Prisma.VoucherUpdateInput>()
      })
    )
    .mutation(async ({ ctx, input }) => await updateVoucherService(ctx.db, input))
});
