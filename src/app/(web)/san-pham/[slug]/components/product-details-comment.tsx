import { Badge, Group, Paper, Rating, Spoiler, Stack, Text, Title } from '@mantine/core';
import Image from 'next/image';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { ProductSafe } from '~/shared/types/trpc/product.types';

export default function ProductDetails({ product }: { product: ProductSafe }) {
  return (
    <Paper withBorder p='md'>
      <Stack>
        <Paper w={300} h={300} pos={'relative'} className='overflow-hidden'>
          <Image
            loading='lazy'
            src={product?.thumbnailUrl || '/images/jpg/empty-300x240.jpg'}
            fill
            alt='Hình ảnh sản phẩm'
            className='object-cover'
          />
        </Paper>
        <Title order={2} className='font-quicksand'>
          {product.name}
        </Title>
        <Group>
          <Badge size='lg' variant='filled'>
            {formatPriceLocaleVi(toNumber(product.price))}
          </Badge>
          <Group gap='xs'>
            <Rating value={product.rating} readOnly color={'#FFC522'} />
            <Text size='sm' c='dimmed'>
              ({product.totalRating} đánh giá)
            </Text>
          </Group>
        </Group>
        <Spoiler
          maxHeight={60}
          showLabel='Xem thêm'
          hideLabel='Ẩn'
          classNames={{
            control: 'text-sm font-bold text-mainColor'
          }}
        >
          <Text size='sm' mb='md'>
            {product.description}
          </Text>
        </Spoiler>
        <Text size='sm' c='dimmed'>
          Mã sản phẩm: {product.id}
        </Text>
      </Stack>
    </Paper>
  );
}
