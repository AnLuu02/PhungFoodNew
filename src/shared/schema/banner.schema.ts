import { z } from 'zod';
import { BannerRole, SectionType } from '../enums';
import { imageFormValueSchema, imageInputSchema } from './image.schema';

export const itemSchema = z.object({
  id: z.string().optional(),
  role: z.nativeEnum(BannerRole),
  altText: z.string(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  bannerSectionId: z.string().optional()
});

export const bannerSectionSchema = z.object({
  id: z.string().optional(),
  code: z.string(),
  type: z.nativeEnum(SectionType),
  title: z.string().optional(),
  isActive: z.boolean().default(false),
  restaurantId: z.string()
});

export const bannerSectionItemInputSchema = itemSchema.extend({
  thumbnail: imageInputSchema
});

export const bannerSectionItemFormValueSchema = itemSchema.extend({
  thumbnailFormValue: imageFormValueSchema,
  originIndex: z.number().int().default(0)
});

export const bannerSectionInputSchema = bannerSectionSchema.extend({
  items: z.array(bannerSectionItemInputSchema)
});

export const bannerSectionFormValueSchema = bannerSectionSchema.extend({
  items: z.array(bannerSectionItemFormValueSchema)
});
export type BannerSectionInput = z.infer<typeof bannerSectionInputSchema>;
export type BannerSectionItemInput = z.infer<typeof bannerSectionItemInputSchema>;

export type BannerSectionFormValues = z.infer<typeof bannerSectionFormValueSchema>;
export type BannerSectionItemFormValues = z.infer<typeof bannerSectionItemFormValueSchema>;
