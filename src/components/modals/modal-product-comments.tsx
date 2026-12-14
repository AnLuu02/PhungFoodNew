'use client';
import { Alert, Flex, Grid, Group, Modal, Title } from '@mantine/core';
import { IconAlertSquareRounded } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import RatingStatistics from '~/app/(web)/san-pham/[slug]/components/client/rating-statistics';
import Comments from '~/components/comments/comments';
import ProductCardCarouselVertical from '~/components/web/cards/card-product-carousel-vertical';
import { ProductSafe } from '~/shared';
import { ModalProps } from '~/shared/types/modal.types';

function ModalProductComments({ type, opened, onClose, data }: ModalProps<ProductSafe>) {
  const { data: user } = useSession();
  return (
    <Modal
      transitionProps={{ transition: 'fade-down', duration: 200 }}
      opened={opened && type === 'comments'}
      onClose={onClose}
      pos={'relative'}
      title={
        <Group align='center'>
          <Title order={2} className='font-quicksand'>
            Đánh giá sản phẩm
          </Title>
          {!user?.user?.id && (
            <Alert
              color='yellow'
              variant='light'
              p='xs'
              title={
                <Flex align={'center'} gap={5}>
                  <IconAlertSquareRounded /> Vui lý đăng nhập để đánh giá sản phẩm.
                </Flex>
              }
            />
          )}
        </Group>
      }
      size='90%'
      className='overflow-y-hidden'
    >
      {type === 'comments' && (
        <Grid>
          <Grid.Col span={3}>
            <ProductCardCarouselVertical data={data} />
          </Grid.Col>
          <Grid.Col span={4}>
            <RatingStatistics productId={data?.id} />
          </Grid.Col>
          <Grid.Col span={5}>
            <Comments productId={data?.id} max_height_scroll={350} />
          </Grid.Col>
        </Grid>
      )}
    </Modal>
  );
}

export default ModalProductComments;
