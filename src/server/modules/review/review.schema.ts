import { Prisma } from '@prisma/client';
import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

const DirectReviewSortField = z.enum(['createdAt', 'updatedAt', 'rating']);

export const listReviewInputSchema = listInputSchema.extend({
  view: viewPresetSchema,
  sort: z
    .array(
      z.object({
        by: DirectReviewSortField.default('createdAt'),
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  relationId: z.string().optional(),
  options: z
    .object({
      distinct: z.custom<Prisma.Enumerable<'userId' | 'productId' | 'id' | 'rating'>>()
    })
    .optional()
});

export type ListReviewInput = z.infer<typeof listReviewInputSchema>;

export type DirectReviewSortField = z.infer<typeof DirectReviewSortField>;
