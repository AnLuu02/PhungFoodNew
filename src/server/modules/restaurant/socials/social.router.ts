import { z } from 'zod';
import { activityLogger, createTRPCRouter, publicProcedure } from '~/server/api/trpc';
import { socialSchemaWithRestaurantId } from '~/shared/schema/restaurant.socials.schema';
import { deleteSocialService, upsertSocialService } from './social.service';

export const socialRouter = createTRPCRouter({
  upsertSocial: publicProcedure
    .use(activityLogger)
    .input(socialSchemaWithRestaurantId)
    .mutation(async ({ ctx, input }) => await upsertSocialService(ctx.db, input)),
  delete: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        id: z.string(),
        platform: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await deleteSocialService(ctx.db, input))
});
