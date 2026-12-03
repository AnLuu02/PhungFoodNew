import { Box, Grid, GridCol } from '@mantine/core';
import { Metadata } from 'next';
import { QuickMenu } from '~/app/(web)/goi-mon-nhanh/components/quick-menu';
import { RecapCart } from '~/components/domain/recap-cart';
import { CategoryDetail, ProductSafe } from '~/shared';
import { api } from '~/trpc/server';

export const revalidate = 60 * 60;
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Gọi món nhanh - Phụng Food',
  description: 'Gọi món nhanh các món ăn miền Tây tại Phụng Food. Đặt hàng tiện lợi và nhanh chóng.'
};

async function FastMenuPage() {
  const LIMIT_DATA = 10;

  const [categoriesData, initFindInfiniteProduct] = await Promise.all([
    api.Category.list({ isAll: true, sort: [], view: 'detail' }),
    api.Product.listInfiniteProduct({
      limit: LIMIT_DATA,
      view: 'safe',
      sort: []
    })
  ]);

  const categories = (categoriesData.items || []) as CategoryDetail[];

  const items = (initFindInfiniteProduct?.items ?? []) as ProductSafe[];
  const nextCursor = initFindInfiniteProduct?.nextCursor;

  return (
    <Box className='mx-auto w-full max-w-[1500px]'>
      <Grid gutter='lg' align='flex-start'>
        <GridCol order={{ base: 2, lg: 1 }} span={{ base: 12, lg: 8 }} h={'fit'}>
          <QuickMenu categories={categories} LIMIT_DATA={LIMIT_DATA} initData={{ items, nextCursor }} />
        </GridCol>

        <GridCol order={{ base: 1, lg: 2 }} span={{ base: 12, lg: 4 }} h={'fit'} className='lg:sticky lg:top-[4.3rem]'>
          <RecapCart quickOrder={true} />
        </GridCol>
      </Grid>
    </Box>
  );
}

export default FastMenuPage;
