import { EntityType, ImageType } from '@prisma/client';
import z from 'zod';

export enum StatusImageAction {
  NEW = 'NEW',
  DELETED = 'DELETED',
  EXISTING = 'EXISTING'
}

export const baseImageSchema = z.object({
  id: z.string().optional(),
  publicId: z.string().nullish(),
  width: z.number().optional(),
  height: z.number().optional(),
  format: z.string().optional(),
  altText: z.string().nullish(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL)
});
export const imageInputSchema = baseImageSchema.extend({
  url: z.string().optional()
});

export const imageFormValueSchema = baseImageSchema.extend({
  url: z.string().optional(),
  urlFile: z.instanceof(File).nullable().optional()
});

export const baseImageUploadSchema = z.object({
  id: z.string().optional(),
  altText: z.string().nullish(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL),
  entityId: z.string().optional(),
  entityType: z.nativeEnum(EntityType).optional(),
  status: z.nativeEnum(StatusImageAction).default(StatusImageAction.EXISTING)
});

export const uploadImageInputSchema = baseImageUploadSchema.extend({
  image: imageInputSchema.nullish()
});

export const uploadImageFormValueSchema = baseImageUploadSchema.extend({
  image: imageFormValueSchema.nullish()
});

export type UploadImageInput = z.infer<typeof uploadImageInputSchema>;
export type UploadImageFormValues = z.infer<typeof uploadImageFormValueSchema>;

export type ImageInput = z.infer<typeof imageInputSchema>;
export type ImageFormValues = z.infer<typeof imageFormValueSchema>;
