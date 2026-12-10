import { z } from 'zod';
import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { baseNotificationTemplateSchema } from '~/shared/schema/notification.schema';
import { listNotificationTemplateInputSchema } from './notification-template.schema';
import {
  createSeedDataNotificationTemplateService,
  listNotificationTemplateService
} from './notification-template.service';

export const notificationTemplateRouter = createTRPCRouter({
  create: publicProcedure
    .use(activityLogger)
    .input(baseNotificationTemplateSchema)
    .mutation(async ({ ctx, input }) => {
      const data = await ctx.db.notificationTemplate.create({ data: input });
      return { code: 'OK', message: 'Tạo template thành công.', data };
    }),

  list: publicProcedure
    .input(listNotificationTemplateInputSchema)
    .query(async ({ ctx, input }) => listNotificationTemplateService(ctx.db, input)),

  createSeedData: protectedProcedure.mutation(
    async ({ ctx }) => await createSeedDataNotificationTemplateService(ctx.db)
  ),

  update: publicProcedure
    .use(activityLogger)
    .input(z.object({ id: z.string(), data: baseNotificationTemplateSchema.partial() }))
    .mutation(async ({ ctx, input }) => {
      const updated = await ctx.db.notificationTemplate.update({ where: { id: input.id }, data: input.data });
      return { code: 'OK', message: 'Cập nhật template thành công.', data: updated };
    }),

  delete: publicProcedure
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      await ctx.db.notificationTemplate.delete({ where: { id: input } });
      return { code: 'OK', message: 'Xóa template thành công.' };
    })
});
