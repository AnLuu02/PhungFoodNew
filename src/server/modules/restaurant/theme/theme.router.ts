import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '~/server/api/trpc';
import { viewPresetSchema } from '~/shared';
import { baseThemeSchema } from '~/shared/schema/restaurant.theme.schema';
import { changeThemeService, getThemeService } from './theme.service';

export const themeRouter = createTRPCRouter({
  changeTheme: publicProcedure
    .input(
      baseThemeSchema.extend({
        restaurantId: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => await changeThemeService(ctx.db, input)),
  getTheme: publicProcedure
    .input(
      z.object({
        view: viewPresetSchema
      })
    )
    .query(async ({ ctx, input }) => await getThemeService(ctx.db))
});
