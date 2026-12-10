import { z } from 'zod';
import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { baseNotificationSchema } from '~/shared/schema/notification.schema';
import { listNotificationInputSchema } from './notification.schema';
import {
  createNotificationService,
  deleteNotificationByIdService,
  deleteNotificationRecipientService,
  listNotificationService,
  pushOnlineNotificationService,
  syncOfflineNotificationService,
  updateActionUserService,
  updateNotificationService
} from './notification.service';

const notificationAdminRouter = createTRPCRouter({});

export const notificationRouter = createTRPCRouter({
  admin: notificationAdminRouter,

  list: publicProcedure
    .input(listNotificationInputSchema)
    .query(({ ctx, input }) => listNotificationService(ctx.db, input, ctx?.session?.user?.id)),

  create: publicProcedure
    .use(activityLogger)
    .input(baseNotificationSchema)
    .mutation(async ({ ctx, input }) => await createNotificationService(ctx.db, input)),

  pushOnline: publicProcedure
    .input(z.object({ notificationId: z.string(), userIds: z.array(z.string()).default([]) }))
    .mutation(async ({ ctx, input }) => await pushOnlineNotificationService(ctx.db, input)),
  syncOffline: publicProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => await syncOfflineNotificationService(ctx.db, input)),

  update: publicProcedure
    .use(activityLogger)
    .input(z.object({ id: z.string(), data: baseNotificationSchema.partial() }))
    .mutation(async ({ ctx, input }) => await updateNotificationService(ctx.db, input)),
  updateActionUser: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        notificationId: z.string(),
        userId: z.string(),
        action: z.enum(['sent', 'delivered', 'read', 'clicked'])
      })
    )
    .mutation(async ({ ctx, input }) => await updateActionUserService(ctx.db, input)),
  deleteById: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        ids: z.array(z.string())
      })
    )
    .mutation(async ({ ctx, input }) => await deleteNotificationByIdService(ctx.db, input)),

  deleteNotificationRecipient: protectedProcedure
    .use(activityLogger)
    .input(
      z.object({
        notifications: z.object({
          ids: z.array(z.string()).default([]),
          recipientIds: z.array(z.string()).default([]),
          userId: z.string()
        })
      })
    )
    .mutation(async ({ ctx, input }) => await deleteNotificationRecipientService(ctx.db, input))
});
