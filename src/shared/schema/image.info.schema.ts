import { EntityType, ImageType } from '@prisma/client';
import z from 'zod';
import { imageClientInputSchema, imageServerInputSchema } from './image.schema';

export enum StatusImageAction {
  NEW = 'NEW',
  DELETED = 'DELETED',
  EXISTING = 'EXISTING'
}
export const baseImageInfoSchema = z.object({
  id: z.string().optional(),
  altText: z.string().nullish(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL),
  entityId: z.string().optional(),
  entityType: z.nativeEnum(EntityType).optional(),
  status: z.nativeEnum(StatusImageAction).optional()
});
export const imageInfoServerInputSchema = baseImageInfoSchema.extend({
  image: imageServerInputSchema.nullish()
});

export const imageInfoClientInputSchema = baseImageInfoSchema.extend({
  image: imageClientInputSchema.nullish()
});

export type ImageInfoServerInput = z.infer<typeof imageInfoServerInputSchema>;
export type ImageInfoClientInput = z.infer<typeof imageInfoClientInputSchema>;
