import { z } from 'zod';

import { activityLogger, createTRPCRouter, publicProcedure, requirePermission } from '~/server/api/trpc';
import { basePaymentSchema } from '~/shared/schema/payment.schema';
import { listPaymentInputSchema } from './payment.schema';
import {
  deletePaymentService,
  getPaymentByIdService,
  listOptionsService,
  listPaymentService,
  upsertPaymentService
} from './payment.service';

export const paymentRouter = createTRPCRouter({
  list: publicProcedure
    .input(listPaymentInputSchema)
    .query(async ({ ctx, input }) => await listPaymentService(ctx.db, input, ctx.session)),

  delete: publicProcedure
    .use(requirePermission('delete:payment'))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deletePaymentService(ctx.db, input)),

  getById: publicProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => await getPaymentByIdService(ctx.db, input)),
  upsert: publicProcedure
    .use(requirePermission('update:payment'))
    .use(requirePermission('create:payment'))
    .use(activityLogger)
    .input(basePaymentSchema)
    .mutation(async ({ ctx, input }) => await upsertPaymentService(ctx.db, input)),

  listOptions: publicProcedure.query(async ({ ctx }) => listOptionsService(ctx.db))
});
