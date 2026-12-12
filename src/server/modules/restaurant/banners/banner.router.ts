import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { viewPresetSchema } from '~/shared';
import { bannerReqSchemaCloudinary } from '~/shared/schema/restaurant.banner.schema';
import { listBannerInputSchema } from './banner.schema';
import {
  deleteBannerService,
  getDefaultBannerService,
  listBannerService,
  setDefaultBannerService,
  upsertBannerService
} from './banner.service';

export const bannerRouter = createTRPCRouter({
  list: protectedProcedure
    .input(listBannerInputSchema)
    .query(async ({ ctx, input }) => await listBannerService(ctx.db, input)),

  upsertBanner: publicProcedure
    .use(activityLogger)
    .input(bannerReqSchemaCloudinary)
    .mutation(async ({ ctx, input }) => await upsertBannerService(ctx.db, input)),

  getDefault: publicProcedure
    .input(
      z.object({
        view: viewPresetSchema
      })
    )
    .query(async ({ ctx, input }) => await getDefaultBannerService(ctx.db, ctx.session, input)),

  setDefaultBanner: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        id: z.string(),
        include: z.custom<Prisma.BannerInclude>().optional()
      })
    )
    .mutation(async ({ ctx, input }) => await setDefaultBannerService(ctx.db, input)),
  deleteBanner: publicProcedure
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteBannerService(ctx.db, input))
});
