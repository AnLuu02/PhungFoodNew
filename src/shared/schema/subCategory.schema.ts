import z from 'zod';
import { createTag } from '~/lib/utils/generate-tag';
import { StatusImageAction } from './image.info.schema';
import { imageClientInputSchema } from './image.schema';

export const baseSubCategorySchema = z.object({
  id: z.string().optional(),
  tag: z.string().optional(),
  isActive: z.boolean().default(true),
  name: z.string({ required_error: 'Tên danh mục con là bắt buộc' }).min(1, 'Tên không được để trống'),
  description: z.string().optional(),
  categoryId: z
    .string({ required_error: 'Danh mục con phải thuộc ít nhất 1 danh mục.' })
    .min(1, 'Danh mục con phải thuộc ít nhất 1 danh mục.')
});

export const subCategoryInputSchema = baseSubCategorySchema
  .extend({
    image: imageClientInputSchema
      .extend({
        status: z.nativeEnum(StatusImageAction).optional()
      })
      .optional()
  })
  .transform(data => ({
    ...data,
    tag: createTag('Danh mục ' + data?.name)
  }));

export type SubCategoryInput = z.infer<typeof subCategoryInputSchema>;
