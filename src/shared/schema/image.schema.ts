import z from 'zod';
import { EntityType, ImageType } from '../enums';

export enum StatusImageAction {
  NEW = 'NEW',
  DELETED = 'DELETED',
  EXISTING = 'EXISTING'
}

export const baseImageSchema = z.object({
  id: z.string(),
  publicId: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  format: z.string().optional(),
  altText: z.string(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL)
});
export const imageInputSchema = baseImageSchema.extend({
  id: z.string().optional(),
  url: z.string(),
  status: z.nativeEnum(StatusImageAction)
});

export const imageFormValueSchema = baseImageSchema.extend({
  id: z.string().optional(),
  publicId: z.string().nullish(),
  url: z.string().optional(),
  urlFile: z.instanceof(File).nullish(),
  status: z.nativeEnum(StatusImageAction)
});

export const baseImageUploadSchema = z.object({
  id: z.string(),
  altText: z.string(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL),
  entityId: z.string(),
  entityType: z.nativeEnum(EntityType),
  status: z.nativeEnum(StatusImageAction).default(StatusImageAction.EXISTING)
});

export const uploadImageInputSchema = baseImageUploadSchema
  .extend({
    id: z.string().optional(),
    image: imageInputSchema.omit({ altText: true, type: true, status: true })
  })
  .superRefine((data, ctx) => {
    const image = data?.image;
    const isCloudinary = image?.url?.startsWith('https://res.cloudinary.com/');
    const hasPublicId = Boolean(image?.publicId?.trim());

    if (isCloudinary && !hasPublicId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ảnh Cloudinary bắt buộc phải có publicId',
        path: ['thumbnail', 'image', 'publicId']
      });
    }
  });

export const uploadImageFormValueSchema = baseImageUploadSchema
  .extend({
    id: z.string().optional(),
    altText: z.string().nullish(),
    image: imageFormValueSchema.omit({ type: true, altText: true })
  })
  .superRefine((data, ctx) => {
    if (!data.altText && (data?.image.url || data?.image.urlFile)) {
      ctx.addIssue({
        code: 'custom',
        path: ['altText'],
        message: 'Mô tả ảnh là bắt buộc khi tải ảnh lên.'
      });
    }
  });

export type UploadImageInput = z.infer<typeof uploadImageInputSchema>;
export type UploadImageFormValues = z.infer<typeof uploadImageFormValueSchema>;

export type ImageInput = z.infer<typeof imageInputSchema>;
export type ImageFormValues = z.infer<typeof imageFormValueSchema>;
