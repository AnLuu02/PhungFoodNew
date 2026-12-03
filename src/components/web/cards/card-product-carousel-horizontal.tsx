'use client';
import { ActionIcon, Badge, Box, Card, Flex, Group, Progress, Text, Tooltip } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconHeartFilled } from '@tabler/icons-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo, useMemo } from 'react';
import { ButtonAddToCart } from '~/components/buttons/add-to-cart-button';
import ButtonToggleLike from '~/components/buttons/toggle-like-button';
import { ButtonViewProduct } from '~/components/buttons/view-product-button';
import { useFavorite } from '~/components/hooks/use-favorite';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { breakpoints } from '~/shared/constants/common.constants';
import { ProductSafe } from '~/shared/types/trpc/product.types';
import { useModalStore } from '~/stores/modal.store';
const ProductCardCarouselHorizontal = ({ data }: { data: ProductSafe }) => {
  const router = useRouter();
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.xs}px)`);
  const openModal = useModalStore(s => s.open);
  const isLiked = useFavorite(data?.id);
  const thumbnail = data?.thumbnailUrl || '/images/jpg/empty-300x240.jpg';
  const [totalQuantityProduct, price, discount] = useMemo(() => {
    return [
      (data?.availableQuantity || 0) + (data?.soldQuantity || 0),
      toNumber(data?.price, 0),
      toNumber(data?.discount, 0)
    ];
  }, [data]);

  return (
    <Card
      withBorder
      key={data?.id + 'horizontal'}
      className='group cursor-pointer overflow-hidden bg-white transition-all duration-300 hover:shadow-lg dark:bg-dark-card'
      padding={0}
      pos={'relative'}
    >
      <Flex h={162} gap={'xs'}>
        <Box w={'36%'} className='group relative flex cursor-pointer items-center justify-center' pos={'relative'}>
          <Image
            loading='lazy'
            id={`productImage-${data?.id}`}
            src={thumbnail}
            fill
            style={{ objectFit: 'cover' }}
            alt={data?.name || 'Product Image'}
          />

          <Box
            pos={'absolute'}
            left={0}
            top={0}
            h='100%'
            w='100%'
            className={
              'visible flex items-center justify-center bg-[rgba(0,0,0,0.2)] transition-all duration-200 ease-in-out sm:group-hover:visible lg:invisible'
            }
          >
            <Group gap={5} className={`mr-1 mt-1 bg-transparent sm:group-hover:animate-fadeDown md:mr-0 md:mt-0`}>
              <ButtonViewProduct data={data} isMobile={isMobile} />
              <ButtonToggleLike isLiked={isLiked} key={data?.id + 'buttonToggleLikehorizontal'} product={data} />
            </Group>
          </Box>
        </Box>

        <Flex direction={'column'} align={'flex-start'} w={'64%'} gap={'xs'} justify={'center'} pr={'md'}>
          <Link href={`/san-pham/${data?.tag}`}>
            <Tooltip label={data?.name}>
              <Text lineClamp={1} size='md' fw={700} className='cursor-pointer text-center hover:text-mainColor'>
                {data?.name || 'Cá thu'}
              </Text>
            </Tooltip>
          </Link>
          <Flex direction={'column'} w={'100%'}>
            <Progress
              size={'sm'}
              classNames={{ section: 'bg-mainColor' }}
              value={((data?.soldQuantity || 0) / totalQuantityProduct) * 100}
            />
            <Flex align={'center'} justify={'space-between'}>
              <Text size='xs' c={'dimmed'}>
                Đã bán: {data?.soldQuantity || 0}/{totalQuantityProduct}
              </Text>
              <Text size='xs' className='text-mainColor'>
                {(((data?.soldQuantity || 0) / totalQuantityProduct) * 100)?.toFixed(2)}%
              </Text>
            </Flex>
          </Flex>
          <Group>
            {data?.discount && (
              <Text size='sm' c={'dimmed'} td='line-through'>
                {formatPriceLocaleVi(price || 0)}
              </Text>
            )}
            <Text size='md' fw={700} className='text-mainColor'>
              {formatPriceLocaleVi((price || 0) - (discount || 0))}
            </Text>
          </Group>
          <Flex w={'100%'} align={'center'} gap={10} justify={'space-between'}>
            <ButtonAddToCart
              item={{
                product: {
                  id: data?.id,
                  price,
                  discount,
                  name: data?.name,
                  thumbnail
                },
                quantity: 1
              }}
              handleAfterAdd={() => openModal('success', data)}
            />
            <Text
              onClick={() => {
                isMobile
                  ? router.push(`/san-pham/${data?.tag}/danh-gia`, { scroll: false })
                  : openModal('comments', data);
              }}
              size='xs'
              className='cursor-pointer text-gray-400 transition-all duration-200 ease-in-out hover:text-subColor hover:underline dark:text-dark-text'
            >
              {data?.totalRating || 0} đánh giá
            </Text>
          </Flex>
        </Flex>
      </Flex>
      {discount ? (
        <Badge color='red' pos={'absolute'} top={10} left={8}>
          Giảm {discount ? ((discount / price) * 100).toFixed(0) + '%' : '20%'}
        </Badge>
      ) : (
        ''
      )}
      {isLiked && (
        <ActionIcon color='red' variant='white' pos='absolute' bottom={10} left={8} radius='xl'>
          <IconHeartFilled size={20} />
        </ActionIcon>
      )}

      <Badge color='red' pos={'absolute'} top={0} right={0} className='animate-wiggle'>
        {data?.rating !== 0 ? data?.rating.toFixed(1) : Number(5).toFixed(1)} ⭐
      </Badge>
    </Card>
  );
};
export default memo(ProductCardCarouselHorizontal);
