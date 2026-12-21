import z from 'zod';
import { createTag } from '~/lib/utils/generate-tag';
import { uploadImageFormValueSchema, uploadImageInputSchema } from './image.schema';

export const baseSubCategorySchema = z.object({
  id: z.string().optional(),
  tag: z.string().optional(),
  isActive: z.boolean().default(true),
  name: z.string({ required_error: 'Tên danh mục con là bắt buộc' }).min(1, 'Tên không được để trống'),
  description: z.string().nullish(),
  categoryId: z
    .string({ required_error: 'Danh mục con phải thuộc ít nhất 1 danh mục.' })
    .min(1, 'Danh mục con phải thuộc ít nhất 1 danh mục.')
});

export const subCategoryFormValueSchema = baseSubCategorySchema
  .extend({
    thumbnail: uploadImageFormValueSchema.optional()
  })
  .transform(data => ({
    ...data,
    tag: createTag('Danh mục ' + data?.name)
  }));

export const subCategoryInputSchema = baseSubCategorySchema.extend({
  tag: z.string().min(1, 'Tag của danh mục là bắt buộc và phải duy nhất.'),
  thumbnail: uploadImageInputSchema.optional()
});

export type SubCategoryFormValues = z.infer<typeof subCategoryFormValueSchema>;
export type SubCategoryInput = z.infer<typeof subCategoryInputSchema>;
