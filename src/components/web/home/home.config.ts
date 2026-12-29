export const POSITION_SECTION_HOME = [
  {
    position: 1,
    key: 'hero_banner',
    component: 'BannerSectionRenderer',
    label: 'Banner chính đầu trang (Hero Banner)',
    visible: true
  },
  {
    position: 2,
    key: 'promo_banner_special',
    component: 'ReusablePromoBanner',
    label: 'Banner ưu đãi đặc biệt (Giảm giá 15%)',
    visible: true
  },
  {
    position: 3,
    key: 'category_carousel',
    component: 'CategoryCarouselSection',
    label: 'Danh mục sản phẩm (Carousel)',
    visible: true
  },
  {
    position: 4,
    key: 'best_seller_products',
    component: 'ProductCarouselWithSidebarBannerSection',
    label: 'Sản phẩm bán chạy (kèm Sidebar Banner)',
    visible: true
  },
  {
    position: 5,
    key: 'three_banners',
    component: 'ThreeBannerSection',
    label: 'Cụm 3 banner quảng cáo',
    visible: true
  },
  {
    position: 6,
    key: 'promotions',
    component: 'PromotionSection',
    label: 'Chương trình khuyến mãi',
    visible: true
  },
  {
    position: 7,
    key: 'featured_products_sidebar',
    component: 'ProductCarouselWithSidebarBannerSection',
    label: 'Sản phẩm nổi bật trong cửa hàng (kèm Sidebar Banner đảo chiều)',
    visible: true
  },
  {
    position: 8,
    key: 'hot_products',
    component: 'ProductHotSection',
    label: 'Sản phẩm Hot',
    visible: true
  },
  {
    position: 9,
    key: 'new_products',
    component: 'ProductNewSection',
    label: 'Sản phẩm mới',
    visible: true
  },
  {
    position: 10,
    key: 'thanh_dam_products',
    component: 'ProductCarouselWithTopTitleSection',
    label: 'Thanh đạm (Rau củ, Các loại nấm)',
    visible: true
  },
  {
    position: 11,
    key: 'tuoi_ngon_products',
    component: 'ProductCarouselWithTopTitleSection',
    label: 'Tươi ngon (Hải sản, Thịt tươi)',
    visible: true
  },
  {
    position: 12,
    key: 'recipe_instructions',
    component: 'RecipeInstructionsSection',
    label: 'Hướng dẫn công thức nấu ăn',
    visible: true
  },
  {
    position: 13,
    key: 'multi_category_list',
    component: 'MultiCategoryListSection',
    label: 'Danh sách đa danh mục',
    visible: true
  },
  {
    position: 14,
    key: 'partners',
    component: 'CarouselListBase',
    label: 'Đối tác của chúng tôi',
    visible: true
  },
  {
    position: 15,
    key: 'promotion_banner',
    component: 'BannerSectionRenderer',
    label: 'Banner quảng cáo',
    visible: true
  }
] as const;

export type HomeSectionKey = (typeof POSITION_SECTION_HOME)[number]['key'];
