import { z } from 'zod';
import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { viewPresetSchema } from '~/shared';
import { bannerSectionInputSchema } from '~/shared/schema/restaurant.banner.schema';
import { listBannerInputSchema } from './banner.schema';
import {
  deleteBannerService,
  getBannerByIdService,
  listBannerService,
  setActiveBannerService,
  upsertBannerService
} from './banner.service';

export const bannerRouter = createTRPCRouter({
  list: protectedProcedure
    .input(listBannerInputSchema)
    .query(async ({ ctx, input }) => await listBannerService(ctx.db, input)),

  getById: publicProcedure
    .input(z.object({ id: z.string(), view: viewPresetSchema }))
    .query(async ({ ctx, input }) => await getBannerByIdService(ctx.db, input)),

  upsertBanner: publicProcedure
    .use(activityLogger)
    .input(bannerSectionInputSchema)
    .mutation(async ({ ctx, input }) => await upsertBannerService(ctx.db, input)),

  setActiveBanner: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await setActiveBannerService(ctx.db, input)),
  deleteBanner: publicProcedure
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteBannerService(ctx.db, input))
});
