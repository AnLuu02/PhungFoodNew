import ProductCardCarouselVertical from '~/components/web/cards/card-product-carousel-vertical';
import { CarouselListBase } from '~/components/web/home/components/carousel-list-base';
import { ProductSafe } from '~/shared';
import { api } from '~/trpc/server';

export const ProductHotSection = async () => {
  const data = await api.Product.list({ page: 1, limit: 6, loai: 'san-pham-hot', view: 'safe', sort: [] });
  const products = (data?.items ?? []) as ProductSafe[];
  if (products.length === 0) return null;

  return (
    <>
      <CarouselListBase
        title='Sản phẩm nổi bật'
        data={products}
        navigation={{
          href: '/thuc-don?loai=san-pham-hot',
          label: 'Xem tất cả'
        }}
        CardElement={ProductCardCarouselVertical}
      />
    </>
  );
};
