import { z } from 'zod';
import { activityLogger, createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { withCloudinaryRollback } from '~/server/utils/cloudinary-wrapper';
import { bannerSectionInputSchema, BannerSectionType, viewPresetSchema } from '~/shared';
import { listBannerInputSchema } from './banner.schema';
import {
  deleteBannerService,
  getBannerByIdService,
  listBannerService,
  setStatusBannerService,
  upsertBannerService
} from './banner.service';

export const bannerRouter = createTRPCRouter({
  list: protectedProcedure
    .input(listBannerInputSchema)
    .query(async ({ ctx, input }) => await listBannerService(ctx.db, input)),

  getById: publicProcedure
    .input(z.object({ id: z.string(), type: z.nativeEnum(BannerSectionType).optional(), view: viewPresetSchema }))
    .query(async ({ ctx, input }) => await getBannerByIdService(ctx.db, input)),

  upsertBanner: publicProcedure
    .use(activityLogger)
    .input(bannerSectionInputSchema)
    .mutation(async ({ ctx, input }) =>
      withCloudinaryRollback(
        input.items.map(item => item.thumbnail?.publicId),
        () => upsertBannerService(ctx.db, input)
      )
    ),

  setStatusBanner: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        id: z.string(),
        isActive: z.boolean()
      })
    )
    .mutation(async ({ ctx, input }) => await setStatusBannerService(ctx.db, input)),

  deleteBanner: publicProcedure
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteBannerService(ctx.db, input))
});
