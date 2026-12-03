'use client';

import { Box, Divider, Grid, GridCol } from '@mantine/core';
import { notFound } from 'next/navigation';
import RatingStatistics from '~/app/(web)/san-pham/[slug]/components/client/rating-statistics';
import Comments from '~/components/comments/comments';
import ProductCardCarouselVertical from '~/components/web/cards/card-product-carousel-vertical';
import { CardSkeleton } from '~/components/web/cards/card-skeleton';
import { ProductSafe } from '~/shared';
import { TOP_POSITION_STICKY } from '~/shared/constants/common.constants';
import { api } from '~/trpc/react';

export default function ProductPage({ params }: { params: { slug: string } }) {
  const productTag = params.slug;
  const { data, isLoading } = api.Product.getByIdOrTag.useQuery({
    key: productTag,
    view: 'safe'
  });

  const product = data as ProductSafe;

  if (isLoading)
    return (
      <Box py='md'>
        <Grid>
          <GridCol
            pos={{ base: 'relative', md: 'sticky' }}
            top={{ base: 0, md: TOP_POSITION_STICKY }}
            className='h-fit'
            span={{ base: 12, sm: 5, md: 3, lg: 3 }}
          >
            <CardSkeleton />
          </GridCol>
          <GridCol
            pos={{ base: 'relative', md: 'sticky' }}
            top={{ base: 0, md: 70 }}
            className='h-fit'
            span={{ base: 12, sm: 6, md: 3, lg: 3 }}
          >
            <CardSkeleton />
            <Divider my='xl' />
          </GridCol>
          <GridCol
            className='h-fit'
            span={{ base: 12, sm: 12, md: 6, lg: 6 }}
            mt={{ base: 'md', sm: 'md', md: 0, lg: 0 }}
          >
            <CardSkeleton />
          </GridCol>
        </Grid>
      </Box>
    );
  if (!product) return notFound();
  return (
    <Box py='md'>
      <Grid>
        <GridCol
          pos={{ base: 'relative', md: 'sticky' }}
          top={{ base: 0, md: TOP_POSITION_STICKY }}
          className='h-fit'
          span={{ base: 12, sm: 5, md: 3, lg: 3 }}
        >
          <ProductCardCarouselVertical data={product} />
        </GridCol>
        <GridCol
          pos={{ base: 'relative', md: 'sticky' }}
          top={{ base: 0, md: 70 }}
          className='h-fit'
          span={{ base: 12, sm: 6, md: 3, lg: 3 }}
        >
          <RatingStatistics productId={product.id} />
          <Divider my='xl' />
        </GridCol>
        <GridCol
          className='h-fit'
          span={{ base: 12, sm: 12, md: 6, lg: 6 }}
          mt={{ base: 'md', sm: 'md', md: 0, lg: 0 }}
        >
          <Comments productId={product?.id} max_height_scroll={500} />
        </GridCol>
      </Grid>
    </Box>
  );
}
