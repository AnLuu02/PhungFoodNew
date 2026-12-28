import {
  BannerRole,
  BannerSectionFormValues,
  BannerSectionItemFormValues,
  ImageType,
  SectionType,
  StatusImageAction
} from '~/shared';

export const DEFAULT_SECTION: BannerSectionFormValues = {
  code: '',
  title: '',
  type: 'CAROUSEL',
  isActive: true,
  restaurantId: '',
  items: []
};

export const SECTION_TYPES = [
  {
    value: SectionType.SINGLE_BANNER,
    label: 'Banner đơn',
    description: 'Chỉ hiển thị duy nhất một ấn phẩm banner.'
  },
  {
    value: SectionType.CAROUSEL,
    label: 'Băng chuyền (Slide)',
    description: 'Hiển thị nhiều banner dạng trượt tự động hoặc vuốt.'
  },
  {
    value: SectionType.GRID,
    label: 'Lưới (Grid)',
    description: 'Sắp xếp nhiều banner song song theo dạng lưới.'
  },
  {
    value: SectionType.MIX,
    label: 'Hỗn hợp (Mix)',
    description: 'Kết hợp băng chuyền chính bên trái và 2 banner cố định bên phải.'
  },
  {
    value: SectionType.HERO_SPLIT,
    label: 'Hero chia cột',
    description: 'Bố cục nổi bật chia vùng giữa banner chính và slide phụ.'
  }
];

export const ROLE_OPTIONS_BY_TYPE: Record<SectionType, { value: BannerRole; label: string }[]> = {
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
