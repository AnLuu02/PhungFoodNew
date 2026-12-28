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
    visible: false
  },
  {
    position: 3,
    key: 'category_carousel',
    component: 'CategoryCarouselSection',
    label: 'Danh mục sản phẩm (Carousel)',
    visible: false
  },
  {
    position: 4,
    key: 'best_seller_products',
    component: 'ProductCarouselWithSidebarBannerSection',
    label: 'Sản phẩm bán chạy (kèm Sidebar Banner)',
    visible: false
  },
  {
    position: 5,
    key: 'three_banners',
    component: 'ThreeBannerSection',
    label: 'Cụm 3 banner quảng cáo',
    visible: false
  },
  {
    position: 6,
    key: 'promotions',
    component: 'PromotionSection',
    label: 'Chương trình khuyến mãi',
    visible: false
  },
  {
    position: 7,
    key: 'featured_products_sidebar',
    component: 'ProductCarouselWithSidebarBannerSection',
    label: 'Sản phẩm nổi bật trong cửa hàng (kèm Sidebar Banner đảo chiều)',
    visible: false
  },
  {
    position: 8,
    key: 'hot_products',
    component: 'ProductHotSection',
    label: 'Sản phẩm Hot',
    visible: false
  },
  {
    position: 9,
    key: 'new_products',
    component: 'ProductNewSection',
    label: 'Sản phẩm mới',
    visible: false
  },
  {
    position: 10,
    key: 'thanh_dam_products',
    component: 'ProductCarouselWithTopTitleSection',
    label: 'Thanh đạm (Rau củ, Các loại nấm)',
    visible: false
  },
  {
    position: 11,
    key: 'tuoi_ngon_products',
    component: 'ProductCarouselWithTopTitleSection',
    label: 'Tươi ngon (Hải sản, Thịt tươi)',
    visible: false
  },
  {
    position: 12,
    key: 'recipe_instructions',
    component: 'RecipeInstructionsSection',
    label: 'Hướng dẫn công thức nấu ăn',
    visible: false
  },
  {
    position: 13,
    key: 'multi_category_list',
    component: 'MultiCategoryListSection',
    label: 'Danh sách đa danh mục',
    visible: false
  },
  {
    position: 14,
    key: 'partners',
    component: 'CarouselListBase',
    label: 'Đối tác của chúng tôi',
    visible: false
  },
  {
    position: 14,
    key: 'promotion_banner',
    component: 'BannerSectionRenderer',
    label: 'Banner quảng cáo',
    visible: true
  }
] as const;

export type HomeSectionKey = (typeof POSITION_SECTION_HOME)[number]['key'];
