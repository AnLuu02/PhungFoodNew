import { Space } from '@mantine/core';
import { Fragment, ReactNode, Suspense } from 'react';
import { BannerSectionRenderer } from '~/components/banner/banner-section-renderer';
import { ComingSoonPage } from '~/components/common/coming-soon';
import Reveal from '~/components/common/reveal';
import { AppSkeleton } from '~/components/loading/app-skeleton';
import { PartnerCard } from '~/components/web/cards/card-partner';
import { CarouselListBase } from '~/components/web/home/components/carousel-list-base';
import { ReusablePromoBanner } from '~/components/web/home/components/reusable-promo-banner';
import { CategoryCarouselSection } from '~/components/web/home/sections/category-carousel-section';
import { MultiCategoryListSection } from '~/components/web/home/sections/multi-category-list-section';
import { ProductCarouselWithSidebarBannerSection } from '~/components/web/home/sections/product-carousel-with-sidebar-banner-section';
import { ProductCarouselWithTopTitleSection } from '~/components/web/home/sections/product-carousel-with-top-title-section';
import { ProductHotSection } from '~/components/web/home/sections/product-hot-section';
import { ProductNewSection } from '~/components/web/home/sections/product-new-section';
import { PromotionSection } from '~/components/web/home/sections/promotion-section';
import { RecipeInstructionsSection } from '~/components/web/home/sections/recipe-instructions-section';
import { ThreeBannerSection } from '~/components/web/home/sections/three-banner-section';
import { formatDateViVN } from '~/lib/utils/format';
import { BannerSectionDetail, BannerSectionViewModel, CategoryDetail } from '~/shared';
import { api, HydrateClient } from '~/trpc/server';
import { HomeSectionKey, POSITION_SECTION_HOME } from './home.config';

const HomeWeb = async ({ banners, categories }: { banners: BannerSectionDetail[]; categories: CategoryDetail[] }) => {
  const safeCategories = Array.isArray(categories) ? categories : [];
  const priorityCategories = safeCategories.slice(0, 3);
  const initCategory = priorityCategories[0];

  if (!initCategory) return <ComingSoonPage />;

  const categoryProps = {
    init: initCategory,
    priorityCategories
  };

  const activeKeys = new Set<HomeSectionKey>(POSITION_SECTION_HOME.filter(item => item.visible).map(item => item.key));

  const prefetchTasks: Promise<unknown>[] = [];

  if (activeKeys.has('best_seller_products')) {
    prefetchTasks.push(
      api.Product.list.prefetch({
        page: 1,
        limit: 6,
        loai: 'san-pham-ban-chay',
        'danh-muc': initCategory.tag,
        view: 'safe',
        sort: []
      })
    );
  }

  if (activeKeys.has('featured_products_sidebar')) {
    prefetchTasks.push(
      api.Product.list.prefetch({
        page: 1,
        limit: 6,
        loai: 'san-pham-hot',
        'danh-muc': initCategory.tag,
        view: 'safe',
        sort: []
      })
    );
  }

  if (activeKeys.has('promotions')) {
    prefetchTasks.push(
      api.Product.list.prefetch({
        page: 1,
        limit: 6,
        loai: 'san-pham-giam-gia',
        view: 'safe',
        sort: []
      })
    );
  }

  if (activeKeys.has('thanh_dam_products')) {
    prefetchTasks.push(
      api.Product.list.prefetch({
        page: 1,
        limit: 6,
        'nguyen-lieu': ['rau-cu'],
        view: 'safe',
        sort: []
      })
    );
  }

  if (activeKeys.has('tuoi_ngon_products')) {
    prefetchTasks.push(
      api.Product.list.prefetch({
        page: 1,
        limit: 6,
        'nguyen-lieu': ['hai-san'],
        view: 'safe',
        sort: []
      })
    );
  }

  await Promise.allSettled(prefetchTasks);

  const listBanners = Array.isArray(banners) ? banners : [];
  const heroBanner = listBanners.find(banner => banner.type === 'MIX') as BannerSectionViewModel | undefined;
  const promotionBanner = listBanners.find(banner => banner.type === 'SINGLE_BANNER') as
    | BannerSectionViewModel
    | undefined;

  const sectionRenderers: Record<HomeSectionKey, () => ReactNode> = {
    hero_banner: () => (heroBanner ? <BannerSectionRenderer section={heroBanner} /> : null),

    promotion_banner: () => (promotionBanner ? <BannerSectionRenderer section={promotionBanner} /> : null),

    promo_banner_special: () => (
      <Reveal z={50}>
        <ReusablePromoBanner
          title='🎉 Ưu đãi đặc biệt 🎉'
          subtitle={
            <>
              🔊 Từ ngày <b className='text-4xl italic text-yellow-500'>{formatDateViVN(new Date())}</b> đến hết ngày{' '}
              <b className='text-4xl italic text-yellow-500'>
                {formatDateViVN(new Date().setDate(new Date().getDate() + 1))}
              </b>{' '}
              giảm giá <b className='text-4xl italic text-yellow-500'> 15%</b> tất cả món ăn có trong cửa hàng.
            </>
          }
          buttonText='Đặt ngay'
          buttonLink='/thuc-don'
          layout='center'
          backgroundImage='/images/jpg/banner_food1.jpg'
          height={400}
          overlayColor='rgba(0,0,0,0.4)'
        />
      </Reveal>
    ),

    category_carousel: () => (
      <Reveal z={50}>
        <CategoryCarouselSection categories={categoryProps} />
      </Reveal>
    ),

    best_seller_products: () => (
      <Reveal z={50}>
        <ProductCarouselWithSidebarBannerSection
          imageUrl='/images/jpg/best-saller.jpg'
          categories={categoryProps}
          loai='san-pham-ban-chay'
        />
      </Reveal>
    ),

    three_banners: () => (
      <Reveal z={50}>
        <ThreeBannerSection />
      </Reveal>
    ),

    promotions: () => (
      <Reveal z={50}>
        <PromotionSection />
      </Reveal>
    ),

    featured_products_sidebar: () => (
      <Reveal z={50}>
        <ProductCarouselWithSidebarBannerSection
          imageUrl='/images/jpg/hot.jpg'
          reverseGrid={true}
          categories={categoryProps}
          title='Sản phẩm nổi bật trong cửa hàng'
          content='Ưu đãi độc quyền - Giảm giá cho hóa đơn trên 100.000 VNĐ'
          loai='san-pham-hot'
        />
      </Reveal>
    ),

    hot_products: () => (
      <Reveal z={50}>
        <Suspense fallback={<AppSkeleton />}>
          <ProductHotSection />
        </Suspense>
      </Reveal>
    ),

    new_products: () => (
      <Reveal z={50}>
        <Suspense fallback={<AppSkeleton />}>
          <ProductNewSection />
        </Suspense>
      </Reveal>
    ),

    thanh_dam_products: () => (
      <Reveal z={50}>
        <ProductCarouselWithTopTitleSection
          title='Thanh đạm'
          categories={[
            { name: 'Rau củ', tag: 'rau-cu' },
            { name: 'Các loại nấm', tag: 'cac-loai-nam' }
          ]}
        />
      </Reveal>
    ),

    tuoi_ngon_products: () => (
      <Reveal z={50}>
        <ProductCarouselWithTopTitleSection
          categories={[
            { name: 'Hải sản', tag: 'hai-san' },
            { name: 'Thịt tươi', tag: 'thit-tuoi' }
          ]}
          title='Tươi ngon'
          imgaePositon='right'
        />
      </Reveal>
    ),

    recipe_instructions: () => (
      <Reveal z={50}>
        <Suspense fallback={<AppSkeleton />}>
          <RecipeInstructionsSection />
        </Suspense>
      </Reveal>
    ),

    multi_category_list: () => (
      <Suspense fallback={<AppSkeleton />}>
        <Reveal z={50}>
          <MultiCategoryListSection categories={categoryProps} />
        </Reveal>
      </Suspense>
    ),

    partners: () => (
      <Reveal z={50}>
        <CarouselListBase
          title='Đối tác của chúng tôi'
          data={Array.from({ length: 7 }, (_, i) => `/images/webp/img_brand_${i + 1}.webp`)}
          configs={{
            slideSize: { base: '70%', sm: '50%', md: '16.6666667%' },
            h: 'max-content'
          }}
          minHeight={180}
          CardElement={PartnerCard}
        />
      </Reveal>
    )
  };

  const renderedSections = [...POSITION_SECTION_HOME]
    .filter(item => item.visible)
    .sort((a, b) => a.position - b.position)
    .map(item => ({
      key: item.key,
      node: sectionRenderers[item.key]()
    }))
    .filter(item => item.node !== null && item.node !== undefined);

  return (
    <HydrateClient>
      {renderedSections.map((section, index) => (
        <Fragment key={section.key}>
          {section.node}
          {index < renderedSections.length - 1 && <Space h='xl' />}
        </Fragment>
      ))}
    </HydrateClient>
  );
};

export default HomeWeb;
