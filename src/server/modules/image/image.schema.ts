import { EntityType, ImageType } from '@prisma/client';
import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const imageListInputSchema = listInputSchema
  .extend({
    view: viewPresetSchema,
    imageType: z.nativeEnum(ImageType).optional(),
    entityType: z.nativeEnum(EntityType).optional(),
    showOrphanedOnly: z.boolean().optional(),
    withAssociation: z.boolean().optional()
  })
  .superRefine((data, ctx) => {
    if (data.view !== 'detail' && data?.withAssociation) {
      ctx.addIssue({
        code: 'custom',
        path: ['withAssociation'],
        message: 'Chỉ có dữ liệu chi tiết mới bao gồm thống kê ảnh được dùng ở những đâu.'
      });
    }
  });

export type ImageListInput = z.infer<typeof imageListInputSchema>;
