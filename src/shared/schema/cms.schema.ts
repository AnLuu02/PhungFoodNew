import { z } from 'zod';
import { CMS_SECTION_TYPES, CmsSectionTypeValue } from '../enums';

export const cmsStyleSchema = z.object({
  useGlobalTheme: z.boolean().default(true),
  backgroundColor: z
    .string()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Mã màu hex không hợp lệ')
    .optional(),
  textColor: z
    .string()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Mã màu hex không hợp lệ')
    .optional(),
  paddingY: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  containerWidth: z.enum(['narrow', 'normal', 'wide', 'full']).default('normal'),
  layoutVariant: z.enum(['left', 'right', 'center']).default('left'),
  borderRadius: z.enum(['none', 'sm', 'md', 'lg']).default('md')
});

export type CmsStyle = z.infer<typeof cmsStyleSchema>;

const cmsImageSchema = z
  .object({
    url: z.string().url('URL ảnh không hợp lệ'),
    publicId: z.string().optional(),
    alt: z.string().default('')
  })
  .superRefine((val, ctx) => {
    if (val.url.includes('res.cloudinary.com') && !val.publicId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ảnh Cloudinary bắt buộc phải có publicId',
        path: ['publicId']
      });
    }
  });

export const CMS_CONTENT_SCHEMAS: Record<CmsSectionTypeValue, z.ZodTypeAny> = {
  HERO_SPLIT: z.object({
    title: z.string().min(1, 'Vui lòng nhập tiêu đề'),
    subtitle: z.string().default(''),
    ctaText: z.string().optional(),
    ctaHref: z.string().optional(),
    image: cmsImageSchema
  }),
  SINGLE_BANNER: z.object({
    title: z.string().min(1, 'Vui lòng nhập tiêu đề'),
    subtitle: z.string().default(''),
    ctaText: z.string().optional(),
    ctaHref: z.string().optional(),
    image: cmsImageSchema.optional()
  }),
  CAROUSEL: z.object({
    items: z.array(
      z.object({
        title: z.string().optional(),
        href: z.string().optional(),
        image: cmsImageSchema
      })
    )
  }),
  GRID: z.object({
    heading: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string().optional(),
        href: z.string().optional(),
        image: cmsImageSchema
      })
    )
  }),
  FEATURES_GRID: z.object({
    heading: z.string().min(1, 'Vui lòng nhập tiêu đề khối'),
    items: z
      .array(
        z.object({
          title: z.string().min(1, 'Vui lòng nhập tiêu đề mục'),
          description: z.string().min(1, 'Vui lòng nhập mô tả')
        })
      )
      .min(1)
  }),
  RICH_TEXT: z.object({
    heading: z.string().optional(),
    html: z.string().default('')
  }),
  CUSTOM_SLOT: z.object({
    heading: z.string().optional(),
    subtitle: z.string().optional()
  })
};

export const createCmsSectionInputSchema = z.object({
  pageId: z.string(),
  code: z
    .string()
    .min(1, 'Vui lòng nhập mã section')
    .regex(/^[a-z0-9_]+$/, 'Mã chỉ gồm chữ thường, số và dấu gạch dưới'),
  name: z.string().min(1, 'Vui lòng nhập tên section'),
  type: z.enum(CMS_SECTION_TYPES)
});

export const updateCmsSectionInputSchema = z.object({
  id: z.string(),
  name: z.string().min(1).optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
  content: z.record(z.unknown()).optional(),
  style: cmsStyleSchema.optional()
});

export const DEFAULT_CMS_STYLE: CmsStyle = {
  useGlobalTheme: true,
  backgroundColor: '#FFFFFF',
  textColor: '#111827',
  paddingY: 'md',
  containerWidth: 'normal',
  layoutVariant: 'left',
  borderRadius: 'md'
};

export const DEFAULT_CMS_CONTENT: Record<CmsSectionTypeValue, Record<string, unknown>> = {
  HERO_SPLIT: {
    title: 'Tiêu đề Hero',
    subtitle: 'Mô tả ngắn',
    ctaText: 'Xem thêm',
    ctaHref: '/menu',
    image: { url: 'https://placehold.co/800x500', alt: 'Hero' }
  },
  SINGLE_BANNER: {
    title: 'Banner mới',
    subtitle: 'Mô tả ngắn',
    ctaText: 'Khám phá',
    ctaHref: '/'
  },
  CAROUSEL: { items: [] },
  GRID: { heading: 'Bộ sưu tập', items: [] },
  FEATURES_GRID: {
    heading: 'Điểm nổi bật',
    items: [{ title: 'Mục 1', description: 'Mô tả ngắn' }]
  },
  RICH_TEXT: { heading: 'Tiêu đề', html: '<p>Nội dung...</p>' },
  CUSTOM_SLOT: { heading: '', subtitle: '' }
};
