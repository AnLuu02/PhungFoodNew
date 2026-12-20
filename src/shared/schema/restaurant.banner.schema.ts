import z from 'zod';
import { uploadImageFormValueSchema, uploadImageInputSchema } from './image.schema';

export const baseBannerSchema = z.object({
  id: z.string().optional(),
  startDate: z.date().optional(),
  isActive: z.boolean().default(false),
  restaurantId: z.string().optional().nullable(),
  endDate: z.date().optional()
});

export const bannerReqSchemaCloudinary = baseBannerSchema.extend({
  imageForEntities: z.array(uploadImageInputSchema).optional()
});
export const bannerInputSchema = baseBannerSchema.extend({
  banner1: uploadImageFormValueSchema.optional(),
  banner2: uploadImageFormValueSchema.optional(),
  galleryInput: z.array(z.instanceof(File)).optional().nullable(),
  gallery: z.array(uploadImageFormValueSchema).optional()
});

export type BannerInput = z.infer<typeof bannerInputSchema>;
export type BannerReqCloudinary = z.infer<typeof bannerReqSchemaCloudinary>;
