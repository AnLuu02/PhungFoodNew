import { z } from 'zod';

import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { baseReviewSchema } from '~/shared/schema/review.schema';
import { listReviewInputSchema } from './review.schema';
import { deleteReviewService, getReviewById, listReviewService, upsertReviewService } from './review.service';

const adminReviewRouter = createTRPCRouter({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, byRating] = await ctx.db.$transaction([
      ctx.db.review.count(),
      ctx.db.review.groupBy({
        by: ['rating'],
        orderBy: { rating: 'asc' },
        _count: { _all: true }
      })
    ]);
    return {
      total,
      byRating: byRating.map(br => ({
        star: br.rating,
        count: br._count && typeof br._count === 'object' ? (br._count?._all ?? 0) : 0
      }))
    };
  })
});

export const reviewRouter = createTRPCRouter({
  admin: adminReviewRouter,

  list: publicProcedure
    .input(listReviewInputSchema)
    .query(async ({ ctx, input }) => await listReviewService(ctx.db, input)),

  delete: publicProcedure
    .use(activityLogger)
    .use(requirePermission('delete:review'))
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteReviewService(ctx.db, input, ctx.session)),

  getReviewsOnlyForOwner: publicProcedure
    .input(
      z.object({
        ownerId: z.string()
      })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.db.review.findMany({
        where: {
          OR: [
            { productId: input.ownerId },
            {
              userId: input.ownerId
            }
          ]
        }
      });
    }),

  getById: publicProcedure
    .input(
      z.object({
        key: z.string(),
        view: viewPreset1Schema
      })
    )
    .query(async ({ ctx, input }) => await getReviewById(ctx.db, input)),

  upsert: publicProcedure
    .use(requirePermission('update:review'))
    .use(requirePermission('create:review'))
    .use(activityLogger)
    .input(baseReviewSchema)
    .mutation(async ({ ctx, input }) => await upsertReviewService(ctx.db, input))
});
