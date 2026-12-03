'use client';
import { ActionIcon, Badge, Box, Card, Flex, Group, Rating, Text, Tooltip } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconHeartFilled } from '@tabler/icons-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo } from 'react';
import { ButtonAddToCart } from '~/components/buttons/add-to-cart-button';
import ButtonToggleLike from '~/components/buttons/toggle-like-button';
import { ButtonViewProduct } from '~/components/buttons/view-product-button';
import { useFavorite } from '~/components/hooks/use-favorite';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { breakpoints } from '~/shared/constants/common.constants';
import { ProductSafe } from '~/shared/types/trpc/product.types';
import { useModalStore } from '~/stores/modal.store';
const ProductCardCarouselVertical = ({ data }: { data: ProductSafe }) => {
  const router = useRouter();
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.xs}px)`);
  const openModal = useModalStore(s => s.open);
  const isLiked = useFavorite(data?.id);
  const thumbnail = data?.thumbnailUrl || '/images/jpg/empty-300x240.jpg';
  const price = toNumber(data?.price, 0);
  const discount = toNumber(data?.discount, 0);

  return (
    <Card
      h={320}
      padding={0}
      key={data?.id + 'vertical'}
      shadow='sm'
      className='group flex transform cursor-pointer flex-col justify-between transition-all duration-300 hover:shadow-xl'
      pos={'relative'}
    >
      <Card.Section pos={'relative'} className='cursor-pointer overflow-hidden' h={'50%'}>
        <Image
          loading='lazy'
          id={`productImage-${data?.id}`}
          src={thumbnail}
          fill
          style={{ objectFit: 'cover' }}
          className='object-cover transition-transform duration-300 group-hover:scale-105'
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
            <ButtonToggleLike isLiked={isLiked} key={data?.id + 'buttonToggleLikevertical'} product={data} />
          </Group>
        </Box>
      </Card.Section>
      <Card.Section h={'50%'} pos={'relative'}>
        <Flex direction='column' gap='sm' pt={10} align='center' className='w-full' h='100%'>
          <Link href={`/san-pham/${data?.tag}`}>
            <Tooltip label={data?.name}>
              <Text
                lineClamp={1}
                size='md'
                fw={700}
                px={10}
                className='cursor-pointer text-center hover:text-mainColor'
              >
                {data?.name || 'Cá thu'}
              </Text>
            </Tooltip>
          </Link>
          <Group m={0}>
            {discount > 0 && (
              <Text size='sm' c={'dimmed'} fw={700} td='line-through'>
                {discount ? `${formatPriceLocaleVi(price)}` : `180.000đ`}
              </Text>
            )}
            <Text size='md' fw={700} className='text-mainColor'>
              {price ? `${formatPriceLocaleVi(price - discount)} ` : `180.000đ`}
            </Text>
          </Group>
          <Flex align={'center'} gap={10} justify={'space-between'}>
            <Rating fractions={4} readOnly value={data?.rating || 0} onChange={() => {}} color={'#FFC522'} />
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
          <Box w={'100%'} px={'xs'}>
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
              style={{ fullWidth: true }}
              handleAfterAdd={() => openModal('success', data)}
            />
          </Box>
        </Flex>

        <Badge
          classNames={{
            root: 'bg-subColor'
          }}
          pr={20}
          pos={'absolute'}
          top={-15}
          right={-10}
        >
          <Text size='xs' fw={700} className='text-black'>
            Đã bán: {data?.soldQuantity}
          </Text>
        </Badge>
      </Card.Section>
      {discount > 0 && (
        <Badge color='red' pos={'absolute'} top={0} left={-10} pl={20}>
          Giảm {discount ? ((discount / price) * 100).toFixed(0) + '%' : '20%'}
        </Badge>
      )}
      {isLiked && (
        <ActionIcon color='red' variant='white' pos='absolute' top={10} right={8} radius='xl'>
          <IconHeartFilled size={20} />
        </ActionIcon>
      )}
    </Card>
  );
};
export default memo(ProductCardCarouselVertical);
