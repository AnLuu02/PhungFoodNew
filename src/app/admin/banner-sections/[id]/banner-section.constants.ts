import { BannerRole, BannerSectionItemFormValues, BannerSectionType, ImageType, StatusImageAction } from '~/shared';

export const SECTION_TYPES = [
  {
    value: BannerSectionType.SINGLE_BANNER,
    label: 'Banner đơn',
    description: 'Chỉ hiển thị duy nhất một ấn phẩm banner.'
  },
  {
    value: BannerSectionType.CAROUSEL,
    label: 'Băng chuyền (Slide)',
    description: 'Hiển thị nhiều banner dạng trượt tự động hoặc vuốt.'
  },
  {
    value: BannerSectionType.GRID,
    label: 'Lưới (Grid)',
    description: 'Sắp xếp nhiều banner song song theo dạng lưới.'
  },
  {
    value: BannerSectionType.MIX,
    label: 'Hỗn hợp (Mix)',
    description: 'Kết hợp băng chuyền chính bên trái và 2 banner cố định bên phải.'
  },
  {
    value: BannerSectionType.HERO_SPLIT,
    label: 'Hero chia cột',
    description: 'Bố cục nổi bật chia vùng giữa banner chính và slide phụ.'
  }
];

export const ROLE_OPTIONS_BY_TYPE: Record<BannerSectionType, { value: BannerRole; label: string }[]> = {
  SINGLE_BANNER: [{ value: BannerRole.DEFAULT, label: 'Banner chính' }],
  CAROUSEL: [{ value: BannerRole.SLIDE, label: 'Slide trình chiếu' }],
  GRID: [{ value: BannerRole.DEFAULT, label: 'Ô lưới (Grid Item)' }],
  MIX: [
    { value: BannerRole.SLIDE, label: 'Slide trình chiếu' },
    { value: BannerRole.SIDE_FIXED_RIGHT_TOP, label: 'Banner phụ phải - Trên' },
    { value: BannerRole.SIDE_FIXED_RIGHT_BOTTOM, label: 'Banner phụ phải - Dưới' }
  ],
  HERO_SPLIT: [
    { value: BannerRole.DEFAULT, label: 'Banner mặc định' },
    { value: BannerRole.SLIDE, label: 'Slide trình chiếu' }
  ]
};

export const createEmptyItem = (
  sortOrder: number,
  init?: Partial<BannerSectionItemFormValues>
): BannerSectionItemFormValues => ({
  role: 'DEFAULT',
  altText: '',
  sortOrder,
  isActive: true,
  startsAt: undefined,
  endsAt: undefined,
  originIndex: 0,
  bannerSectionId: undefined,
  thumbnailFormValue: {
    altText: '',
    url: '',
    publicId: '',
    status: StatusImageAction.NEW,
    type: ImageType.THUMBNAIL
  },
  ...init
});

export const DEFAULT_SECTION_SETTINGS = {
  SINGLE_BANNER: {
    height: 320,
    aspectRatio: '16/5',
    objectFit: 'cover',
    radius: 8
  },

  CAROUSEL: {
    height: 360,
    autoplay: true,
    interval: 5000,
    showArrows: true,
    showDots: true,
    effect: 'slide',
    gap: 12
  },

  GRID: {
    columns: {
      desktop: 4,
      tablet: 2,
      mobile: 1
    },
    gap: 12,
    aspectRatio: '4/3',
    radius: 8
  },

  HERO_SPLIT: {
    height: 400,
    imagePosition: 'LEFT',
    imageRatio: 55,
    contentAlign: 'LEFT',
    gap: 24
  },

  MIX: {
    carouselPosition: 'LEFT',
    carouselWidth: 65,
    height: 320,
    gap: 12,
    sideBannerHeight: 154,
    radius: 8,
    responsiveBreakpoint: 768
  }
} as const;
