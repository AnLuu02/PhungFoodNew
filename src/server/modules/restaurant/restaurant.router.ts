import z from 'zod';
import { activityLogger, createTRPCRouter, publicProcedure, requirePermission } from '~/server/api/trpc';
import { withCloudinaryRollback } from '~/server/utils/cloudinary-wrapper';
import { viewPresetSchema } from '~/shared';
import { restaurantInputSchema } from '~/shared/schema/restaurant.schema';
import { getRestaurantInfoService, upsertRestaurantService } from './restaurant.service';

export const restaurantRouter = createTRPCRouter({
  getRestaurantInfo: publicProcedure
    .input(
      z.object({
        view: viewPresetSchema
      })
    )
    .query(async ({ ctx, input }) => await getRestaurantInfoService(ctx.db, input, ctx.session)),
  upsert: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(restaurantInputSchema)
    .mutation(async ({ ctx, input }) =>
      withCloudinaryRollback(input.logoImage?.publicId ?? [], () => upsertRestaurantService(ctx.db, input))
    )
});
