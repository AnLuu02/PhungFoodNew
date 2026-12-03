import { Box, Center, Group, Paper, ScrollAreaAutosize, Stack, Text, Tooltip } from '@mantine/core';
import Image from 'next/image';
import Link from 'next/link';
import Empty from '~/components/common/empty';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { ProductDetail } from '~/shared';
import { TOP_POSITION_STICKY } from '~/shared/constants/common.constants';
import { api } from '~/trpc/server';
export default async function SuggestionProducts({
  categoryId,
  productId
}: {
  categoryId?: string;
  productId?: string;
}) {
  const data = (await api.Product.getFilter({
    keys: categoryId ? [categoryId] : [],
    ...(productId ? { excludes: [productId] } : {}),
    view: 'detail'
  })) as ProductDetail[];

  return (
    <Paper
      withBorder
      mah={400}
      pos={'sticky'}
      top={TOP_POSITION_STICKY}
      right={0}
      className={`h-fit ${data.length == 0 ? 'hidden sm:block' : ''}`}
      mt={{ base: 50, sm: 0, md: 0, lg: 0 }}
    >
      <Center className='rounded-t-md bg-mainColor p-2 text-white'>
        <Text size='sm' fw={700}>
          Có thể bạn thích
        </Text>
      </Center>
      <ScrollAreaAutosize mah={350} scrollbarSize={5}>
        <Stack p='md'>
          {!data || data?.length <= 0 ? (
            <Empty title='Oops! Trống rỗng.' content='Không có sản phẩm phù hợp' size='sm' />
          ) : (
            data?.map(product => {
              const price = toNumber(product?.price, 0);
              const discount = toNumber(product?.discount, 0);
              return (
                <Group key={product.id} wrap='nowrap' className='cursor-pointer'>
                  <Paper p={0} m={0} w={60} h={60} pos={'relative'} className='overflow-hidden'>
                    <Image
                      loading='lazy'
                      src={product?.thumbnailUrl || '/images/jpg/empty-300x240.jpg'}
                      fill
                      alt='Hình ảnh sản phẩm'
                      className='object-cover'
                    />
                  </Paper>
                  <Box>
                    <Link href={`/san-pham/${product?.tag}`}>
                      <Tooltip label={product?.name}>
                        <Text
                          lineClamp={1}
                          size='md'
                          fw={700}
                          className='cursor-pointer text-black hover:text-mainColor dark:text-dark-text'
                        >
                          {product?.name || 'Cá thu'}
                        </Text>
                      </Tooltip>
                    </Link>
                    <Group gap='xs'>
                      <Text className='text-red-600' fw={700}>
                        {formatPriceLocaleVi(price - discount)}
                      </Text>
                      {discount > 0 && (
                        <Text c='dimmed' td='line-through' size='sm'>
                          {formatPriceLocaleVi(price)}
                        </Text>
                      )}
                    </Group>
                  </Box>
                </Group>
              );
            })
          )}
        </Stack>
      </ScrollAreaAutosize>
    </Paper>
  );
}
