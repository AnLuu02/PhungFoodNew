import { ActivityStatus } from '@prisma/client';
import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const filterActivityLogInputSchema = z.object({
  entityType: z.string().optional(),
  action: z.string().optional(),
  userId: z.string().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  status: z.nativeEnum(ActivityStatus).optional(),
  entityId: z.string().optional()
});

export const listActivityLogInputSchema = listInputSchema.extend({
  view: viewPreset1Schema,
  cursor: z.string().nullish(),
  sort: z
    .array(
      z.object({
        by: z.enum(['createdAt', 'updatedAt', 'status']),
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  filters: filterActivityLogInputSchema.optional()
});

export type ListActivityLogInput = z.infer<typeof listActivityLogInputSchema>;
