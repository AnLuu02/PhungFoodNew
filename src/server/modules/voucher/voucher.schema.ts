import { VoucherType } from '@prisma/client';
import z from 'zod';
import { listInputSchema, STATUS_FILTER_VOUCHER, viewPreset1Schema } from '~/shared';

const DirectVoucherSortField = z.enum([
  'createdAt',
  'updatedAt',
  'code',
  'maxDiscount',
  'minOrderPrice',
  'discountValue',
  'startDate',
  'endDate',
  'quantity',
  'quantityForUser',
  'usedQuantity',
  'pointUser'
]);

const keys = Object.keys(STATUS_FILTER_VOUCHER) as [
  keyof typeof STATUS_FILTER_VOUCHER,
  ...(keyof typeof STATUS_FILTER_VOUCHER)[]
];

export const StatusEnum = z.enum(keys);

export const listVoucherInputSchema = listInputSchema.extend({
  view: viewPreset1Schema,
  sort: z
    .array(
      z.object({
        by: DirectVoucherSortField,
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  status: z.array(StatusEnum).default([]),
  type: z.nativeEnum(VoucherType).optional(),
  applyAll: z.boolean().default(false).optional()
});

export type ListVoucherInput = z.infer<typeof listVoucherInputSchema>;

export type DirectVoucherSortField = z.infer<typeof DirectVoucherSortField>;
