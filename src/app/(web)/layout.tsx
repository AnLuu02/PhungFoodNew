import { Box } from '@mantine/core';
import FloatingWidget from '~/components/common/floating-widget';
import { ServiceRestaurantSection } from '~/components/domain/service-restaurant-section';
import FooterWeb from '~/components/web/footer/footer-web';
import { NavigationFixed } from '~/components/web/header/components/navigation-fixed';
import HeaderWeb from '~/components/web/header/header-web';
import { HeaderClient } from '~/components/web/header/sections/header-first';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import { FavoriteProvider } from '~/providers/favorite-provider';
import { getServerAuthSession } from '~/server/auth';
import { FavouriteFoodSafe, ListPaginationResult, RestaurantDetail } from '~/shared';
import { RESTAURANT_KEY } from '~/shared/constants/redis-keys';
import { api } from '~/trpc/server';

const getInitRestaurant = async () => {
  return await withRedisCache(
    RESTAURANT_KEY.active,
    () => api.Restaurant.getRestaurantInfo({ view: 'detail' }),
    60 * 60 * 24
  );
};

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const [restaurantInit, session] = await Promise.all([getInitRestaurant(), getServerAuthSession()]);
  const userId = session?.user?.id;
  const favourites = (
    userId ? await api.FavouriteFood.list({ keys: [userId], isAll: true, view: 'safe', sort: [] }) : undefined
  ) as ListPaginationResult<FavouriteFoodSafe> | undefined;
  const restaurant = restaurantInit as RestaurantDetail;
  return (
    <>
      <FavoriteProvider favourites={favourites} />
      <HeaderClient restaurant={restaurant} />
      <HeaderWeb />
      <Box className='relative w-full pb-[70px] sm:pb-0'>
        <Box px={{ base: 10, sm: 30, md: 30, lg: 130 }} mt={'md'}>
          {children}
        </Box>
        <Box px={{ base: 20, lg: 130 }}>
          <ServiceRestaurantSection />
        </Box>
        <FloatingWidget restaurant={restaurant} />
        <FooterWeb restaurant={restaurant} />
      </Box>
      <NavigationFixed />
    </>
  );
};

export default Layout;
