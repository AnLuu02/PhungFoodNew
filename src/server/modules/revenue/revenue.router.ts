import { z } from 'zod';

import { createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import { Period } from '~/shared/types';
import {
  getDistributionProductsService,
  getOverviewDetailRevenueService,
  getOverviewRevenueService,
  getRevenueByCategoryService,
  getRevenueOrderStatusService,
  getStatisticsSpentUserService,
  getTopProductsService,
  getTopUsersService
} from './revenue.service';

export const revenueRouter = createTRPCRouter({
  getStatisticsSpentUser: protectedProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional(),
        period: z.custom<Period>()
      })
    )

    .query(async ({ ctx, input }) => await getStatisticsSpentUserService(ctx.db, ctx.session.user.id, input)),

  getTopUsers: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional(),
        limit: z.number().optional().optional()
      })
    )
    .query(async ({ ctx, input }) => await getTopUsersService(ctx.db, input)),
  getTopProducts: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional()
      })
    )
    .query(async ({ ctx, input }) => await getTopProductsService(ctx.db, input)),
  getDistributionProducts: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional()
      })
    )
    .query(async ({ ctx, input }) => await getDistributionProductsService(ctx.db, input)),
  getRevenueOrderStatus: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional()
      })
    )
    .query(async ({ ctx, input }) => await getRevenueOrderStatusService(ctx.db, input)),
  getRevenueByCategory: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional()
      })
    )
    .query(async ({ ctx, input }) => await getRevenueByCategoryService(ctx.db, input)),

  getOverview: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional(),
        period: z.custom<Period>()
      })
    )
    .query(async ({ ctx, input }) => await getOverviewRevenueService(ctx.db, input)),
  getOverviewDetail: publicProcedure
    .input(
      z.object({
        startTime: z.number().optional(),
        endTime: z.number().optional()
      })
    )
    .query(async ({ ctx, input }) => getOverviewDetailRevenueService(ctx.db, input))
});
