import { OrderStatus } from '@prisma/client';
import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';
export const directOrderSortFieldSchema = z.enum([
  'createdAt',
  'updatedAt',
  'finalAmount',
  'discountAmount',
  'shippingAmount',
  'taxAmount',
  'transDate',
  'originalAmount'
]);

export const listOrderInputSchema = listInputSchema.extend({
  view: viewPreset1Schema,
  sort: z
    .array(
      z.object({
        by: directOrderSortFieldSchema,
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  status: z.nativeEnum(OrderStatus).optional(),
  onlyMine: z.boolean().optional(),
  periodValue: z.number().int().optional(),
  period: z
    .object({
      startTime: z.number().optional(),
      endTime: z.number().optional()
    })
    .optional()
});

export type ListOrderInput = z.infer<typeof listOrderInputSchema>;
export type DirectOrderSortField = z.infer<typeof directOrderSortFieldSchema>;
