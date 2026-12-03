import { PrismaClient } from '@prisma/client';
import { Session } from 'next-auth';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import { listProductService } from '~/server/modules/product/product.service';
import { getOneBannerService } from '~/server/modules/restaurant/restaurant.banner.service';
import { getBaseRestaurantActiveClientService } from '~/server/modules/restaurant/restaurant.service';
import { RESTAURANT_KEY } from '~/shared/constants/redis-keys';
import { listCategoryService } from '../category';

export const getInitPageService = async (db: PrismaClient, session: Session | null) => {
  const [banners, categories] = await Promise.all([
    getOneBannerService(db, session),
    listCategoryService(db, {
      isAll: true,
      sort: [],
      view: 'detail',
      page: 0,
      limit: 0
    })
  ]);

  return {
    banners,
    categories: categories.items ?? []
  };
};

export const getInitAboutUs = async (db: PrismaClient) => {
  const [restaurant, productBestSaler] = await Promise.all([
    withRedisCache(RESTAURANT_KEY.active, () => getBaseRestaurantActiveClientService(db), 60 * 60 * 24),
    listProductService(db, {
      page: 1,
      limit: 3,
      loai: 'san-pham-ban-chay',
      'nguyen-lieu': [],
      sort: [],
      status: 'active',
      view: 'safe'
    })
  ]);

  return {
    restaurant,
    productBestSaler
  };
};
