export const THEME_KEY = {
  default: `theme:default`
};

export const PAGE_KEY = {
  home: 'page:home',
  about: 'page:about'
};

export const RESTAURANT_KEY = {
  active: 'restaurant:active',
  full: `restaurant:full:active`
};

export const PRODUCT_KEY = {
  all: ['all'],
  detail: (slug: string) => `product:${slug}`,
  safe: (slug: string) => `product:safe:${slug}`,
  option: (slug: string) => `product:option:${slug}`,
  full: (slug: string) => `product:full:${slug}`
};

export const CATEGORY_KEY = {
  listDetail: `category:all:list:detail`
};
export const SUBCATEGORY_KEY = {
  listDetail: `subCategory:list:detail`
};
