import { Prisma } from '@prisma/client';
import z from 'zod';
import { DirectReviewSortFieldSchema } from './review.schema';
import { REVIEW_DETAIL_SELECT, REVIEW_OPTION_SELECT, REVIEW_SAFE_SELECT } from './review.select';

export type ReviewOption = Prisma.ReviewGetPayload<{ select: typeof REVIEW_OPTION_SELECT }>;
export type ReviewDetail = Prisma.ReviewGetPayload<{ select: typeof REVIEW_DETAIL_SELECT }>;
export type ReviewSafe = Prisma.ReviewGetPayload<{ select: typeof REVIEW_SAFE_SELECT }>;

export type DirectReviewSortField = z.infer<typeof DirectReviewSortFieldSchema>;
