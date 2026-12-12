import { z } from 'zod';
import { activityLogger, createTRPCRouter, publicProcedure } from '~/server/api/trpc';
import { baseOpeningHourSchema } from '~/shared/schema/restaurant.openingHours.schema';
import { updateOpeningHoursService } from './opening-hours.service';

export const openingHourRouter = createTRPCRouter({
  updateOpeningHours: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        data: z.array(baseOpeningHourSchema)
      })
    )
    .mutation(async ({ ctx, input }) => await updateOpeningHoursService(ctx.db, input))
});
