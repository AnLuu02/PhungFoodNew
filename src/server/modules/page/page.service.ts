import { PrismaClient } from '@prisma/client';
import { Session } from 'next-auth';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import { listProductService } from '~/server/modules/product/product.service';
import { RESTAURANT_KEY } from '~/shared/constants/redis-keys';
import { listCategoryService } from '../category';
import { getRestaurantInfoService, RestaurantDetail } from '../restaurant';
import { BannerSectionDetail, listBannerService } from '../restaurant/banners';

export const getInitPageService = async (db: PrismaClient, session: Session | null) => {
  const [banners, categories] = await Promise.all([
    listBannerService(db, { page: 0, limit: 0, view: 'detail', sort: [], isAll: true }),
    listCategoryService(db, {
      isAll: true,
      sort: [],
      view: 'detail',
      page: 0,
      limit: 0
    })
  ]);

  return {
    banners: (banners?.items ?? []) as BannerSectionDetail[],
    categories: categories.items ?? []
  };
};

export const getInitAboutUsService = async (db: PrismaClient, session: Session | null) => {
  const [restaurant, productBestSaler] = await Promise.all([
    withRedisCache(
      RESTAURANT_KEY.active,
      () =>
        getRestaurantInfoService(
          db,
          {
            view: 'detail'
          },
          session
        ),
      60 * 60 * 24
    ),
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
    restaurant: restaurant as RestaurantDetail,
    productBestSaler
  };
};
