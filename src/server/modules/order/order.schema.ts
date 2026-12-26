import z from 'zod';
import { listInputSchema, OrderStatus, viewPresetSchema } from '~/shared';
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
  view: viewPresetSchema,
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
