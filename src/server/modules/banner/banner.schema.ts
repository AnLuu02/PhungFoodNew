import { z } from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

const aspectRatioSchema = z.enum(['16/5', '16/9', '4/3', '1/1', '3/4']);

const objectFitSchema = z.enum(['cover', 'contain']);

const radiusSchema = z.number().int().min(0).max(48);

export const listBannerInputSchema = listInputSchema.extend({
  view: viewPresetSchema,
  isActive: z.boolean().optional()
});

export type ListBannerInput = z.infer<typeof listBannerInputSchema>;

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

  slide: z.object({
    autoplay: z.boolean().default(true),
    autoplayDelay: z.number().int().min(1000).max(30000).default(5000),
    aspectRatio: aspectRatioSchema.default('16/5')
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

// export const BANNER_DEFAULT_SETTINGS = {
//   SINGLE_BANNER: singleBannerSettingsSchema.parse({}),
//   CAROUSEL: carouselSettingsSchema.parse({}),
//   GRID: gridSettingsSchema.parse({}),
//   MIX: mixSettingsSchema.parse({}),
//   HERO_SPLIT: heroSplitSettingsSchema.parse({})
// } as const;

// export function parseBannerSettings(type: keyof typeof BANNER_DEFAULT_SETTINGS, value: unknown) {
//   switch (type) {
//     case 'SINGLE_BANNER':
//       return singleBannerSettingsSchema.parse(value ?? {});

//     case 'CAROUSEL':
//       return carouselSettingsSchema.parse(value ?? {});

//     case 'GRID':
//       return gridSettingsSchema.parse(value ?? {});

//     case 'MIX':
//       return mixSettingsSchema.parse(value ?? {});

//     case 'HERO_SPLIT':
//       return heroSplitSettingsSchema.parse(value ?? {});
//   }
// }
