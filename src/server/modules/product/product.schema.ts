import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const directProductSortFieldtSchema = z.enum([
  'createdAt',
  'updatedAt',
  'name',
  'rating',
  'price',
  'discount',
  'soldQuantity',
  'availableQuantity'
]);

export const productSearchParamSchema = listInputSchema.extend({
  view: viewPreset1Schema.default('safe'),
  status: z.enum(['active', 'inactive']).default('active'),
  excludes: z.array(z.string()).optional(),
  sort: z
    .array(
      z.object({
        by: directProductSortFieldtSchema,
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  tag: z.string().optional(),
  'nguyen-lieu': z.array(z.string()).default([]),
  'danh-muc': z.string().optional(),
  'loai-san-pham': z.string().optional(),
  loai: z.enum(['san-pham-moi', 'san-pham-giam-gia', 'san-pham-hot', 'san-pham-ban-chay']).optional(),
  price: z
    .object({
      min: z.coerce.number().nonnegative().optional(),
      max: z.coerce.number().nonnegative().optional()
    })
    .optional(),
  rating: z.coerce.number().min(0).max(5).optional()
});

export type _LOAI = 'san-pham-ban-chay' | 'san-pham-giam-gia' | 'san-pham-moi' | 'san-pham-hot';

export type DirectProductSortField = z.infer<typeof directProductSortFieldtSchema>;

export type ProductSearchParam = z.infer<typeof productSearchParamSchema>;
