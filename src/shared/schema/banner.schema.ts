import { z } from 'zod';
import { BannerRole } from '../enums';
import { imageFormValueSchema, imageInputSchema } from './image.schema';

const aspectRatioSchema = z.enum(['16/5', '16/9', '4/3', '1/1', '3/4']);

const objectFitSchema = z.enum(['cover', 'contain']);

const radiusSchema = z.number().int().min(0).max(48);

export const mixLayoutSchema = z.enum(['SLIDE_LEFT_RIGHT_FIXED', 'SLIDE_RIGHT_LEFT_FIXED', 'SLIDE_CENTER_FOUR_SIDES']);

export const singleBannerSettingsSchema = z.object({
  aspectRatio: aspectRatioSchema.default('16/5'),
  objectFit: objectFitSchema.default('cover'),
  borderRadius: radiusSchema.default(16),
  container: z.enum(['contained', 'full']).default('contained')
});

export const carouselSettingsSchema = z.object({
  autoplay: z.boolean().default(true),
  autoplayDelay: z.number().int().min(1000).max(30000).default(5000),
  showArrows: z.boolean().default(true),
  showDots: z.boolean().default(true),
  loop: z.boolean().default(true),
  aspectRatio: aspectRatioSchema.default('16/5'),
  objectFit: objectFitSchema.default('cover'),
  borderRadius: radiusSchema.default(16)
});

export const gridSettingsSchema = z.object({
  columns: z
    .object({
      desktop: z.number().int().min(1).max(6).default(3),
      tablet: z.number().int().min(1).max(4).default(2),
      mobile: z.number().int().min(1).max(2).default(1)
    })
    .default({
      desktop: 3,
      tablet: 2,
      mobile: 1
    }),
  gap: z.number().int().min(0).max(48).default(16),
  aspectRatio: aspectRatioSchema.default('4/3'),
  objectFit: objectFitSchema.default('cover'),
  borderRadius: radiusSchema.default(12)
});

export const mixSettingsSchema = z.object({
  layout: z
    .enum(['PRIMARY_LEFT_SECONDARY_RIGHT', 'PRIMARY_RIGHT_SECONDARY_LEFT'])
    .default('PRIMARY_LEFT_SECONDARY_RIGHT'),

  slide: z
    .object({
      autoplay: z.boolean().default(true),
      autoplayDelay: z.number().int().min(1000).max(30000).default(5000),
      aspectRatio: aspectRatioSchema.default('16/5')
    })
    .default({
      autoplay: true,
      autoplayDelay: 5000,
      aspectRatio: '16/5'
    }),

  side: z
    .object({
      count: z.number().int().min(1).max(4).default(2),
      aspectRatio: aspectRatioSchema.default('16/9')
    })
    .default({
      count: 2,
      aspectRatio: '16/9'
    }),

  gap: z.number().int().min(0).max(48).default(12),
  borderRadius: radiusSchema.default(12)
});

export const heroSplitSettingsSchema = z.object({
  imagePosition: z.enum(['left', 'right']).default('right'),
  contentPosition: z.enum(['left', 'right']).default('left'),
  contentWidth: z.number().min(25).max(70).default(45),
  minHeight: z.number().int().min(250).max(900).default(480),
  background: z.string().default('#F5F1E8'),
  overlay: z.boolean().default(false),
  borderRadius: radiusSchema.default(20)
});

export const bannerSettingsSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('SINGLE_BANNER'),
    settings: singleBannerSettingsSchema
  }),
  z.object({
    type: z.literal('CAROUSEL'),
    settings: carouselSettingsSchema
  }),
  z.object({
    type: z.literal('GRID'),
    settings: gridSettingsSchema
  }),
  z.object({
    type: z.literal('MIX'),
    settings: mixSettingsSchema
  }),
  z.object({
    type: z.literal('HERO_SPLIT'),
    settings: heroSplitSettingsSchema
  })
]);

export const bannerContentSchema = z.object({
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  buttonText: z.string().optional(),
  buttonUrl: z.string().optional()
});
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

const baseBannerSectionSchema = z.object({
  id: z.string().optional(),
  code: z.string(),
  title: z.string().optional(),
  isActive: z.boolean().default(false),
  restaurantId: z.string()
});

export const bannerSectionSchema = baseBannerSectionSchema.and(bannerSettingsSchema);

export const bannerSectionItemInputSchema = itemSchema.extend({
  thumbnailUrl: z.string(),
  thumbnailAltText: z.string(),
  thumbnail: imageInputSchema
});

export const bannerSectionItemFormValueSchema = itemSchema.extend({
  thumbnailFormValue: imageFormValueSchema,
  originIndex: z.number().int().default(0)
});

export const bannerSectionInputSchema = bannerSectionSchema.and(
  z.object({
    items: z.array(bannerSectionItemInputSchema)
  })
);

export const bannerSectionFormValueSchema = bannerSectionSchema.and(
  z.object({
    items: z.array(bannerSectionItemFormValueSchema)
  })
);

export type BannerSectionInput = z.infer<typeof bannerSectionInputSchema>;
export type BannerSectionItemInput = z.infer<typeof bannerSectionItemInputSchema>;
export type BannerSectionFormValues = z.infer<typeof bannerSectionFormValueSchema>;
export type BannerSectionItemFormValues = z.infer<typeof bannerSectionItemFormValueSchema>;
