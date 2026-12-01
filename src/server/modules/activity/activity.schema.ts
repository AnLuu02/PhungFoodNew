import { ActivityStatus } from '@prisma/client';
import z from 'zod';
import { listInputSchema } from '~/shared';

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
  cursor: z.string().nullish(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'status']).default('createdAt'),
  filters: filterActivityLogInputSchema.optional()
});

export type ListActivityLogInput = z.infer<typeof listActivityLogInputSchema>;
