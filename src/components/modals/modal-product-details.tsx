'use client';

import { Carousel } from '@mantine/carousel';
import {
  ActionIcon,
  Badge,
  Card,
  Flex,
  Grid,
  GridCol,
  Group,
  Modal,
  NumberInput,
  Paper,
  Rating,
  ScrollAreaAutosize,
  Select,
  Skeleton,
  Spoiler,
  Stack,
  Text
} from '@mantine/core';
import { ImageType } from '@prisma/client';
import { IconX } from '@tabler/icons-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ButtonAddToCart } from '~/components/buttons/add-to-cart-button';
import { ShareSocials } from '~/components/common/share-social';
import { ImageZoomModal } from '~/components/modals/modal-zoom-image';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { ProductSafe } from '~/shared';
import { ModalProps } from '~/shared/types/modal.types';
import { api } from '~/trpc/react';

function ModalProductDetails({ type, opened, onClose, data }: ModalProps<ProductSafe>) {
  const { data: gallery, isLoading } = api.Product.getGallery.useQuery(data?.id ?? data?.tag, {
    enabled: !!opened && type === 'details'
  });
  const [quantity, setQuantity] = useState(1);
  const [currentImage, setCurrentImage] = useState('');
  const [showfullImage, setShowfullImage] = useState(false);
  const inStock = data?.availableQuantity > 0;

  const thumbnail = data?.thumbnailUrl || '/images/png/delicious-burger-fries.png';

  const discount = toNumber(data?.discount);
  const price = toNumber(data?.price);

  useEffect(() => {
    setQuantity(1);
  }, [data]);

  return (
    <>
      <Modal
        scrollAreaComponent={ScrollAreaAutosize}
        className='overflow-hidden'
        opened={opened && type === 'details'}
        onClose={onClose}
        size='70%'
        h={'max-content'}
        transitionProps={{ transition: 'fade-down', duration: 200 }}
        padding='md'
        withCloseButton={false}
        pos={'relative'}
      >
        <ActionIcon bg={'transparent'} c='black' pos={'absolute'} top={5} right={10} onClick={onClose}>
          <IconX size={20} />
        </ActionIcon>
        {type === 'details' && (
          <Grid>
            <GridCol span={{ base: 12, lg: 5 }}>
              <Paper w={'100%'} h={350} pos={'relative'} className='overflow-hidden'>
                <Image
                  loading='lazy'
                  src={thumbnail}
                  alt={data?.name}
                  className='cursor-pointer object-cover'
                  fill
                  onClick={() => {
                    setCurrentImage(data?.thumbnailUrl || '/images/jpg/empty-300x240.jpg');
                    setShowfullImage(true);
                  }}
                />
              </Paper>
              <Carousel
                w={'100%'}
                slideSize={{ base: '100%', sm: '50%', md: '25%' }}
                slideGap={23}
                h={74}
                mt={10}
                align='start'
                containScroll='trimSnaps'
                withControls={false}
                slidesToScroll={1}
              >
                {isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <Carousel.Slide key={`skeleton-${index}`}>
                        <Skeleton h={74} w='100%' radius='sm' />
                      </Carousel.Slide>
                    ))
                  : gallery?.imageForEntities?.map((item, index: number) => {
                      if (item?.type === ImageType.GALLERY && item?.image?.url) {
                        return (
                          <Carousel.Slide key={item?.id}>
                            <Card withBorder>
                              <Card.Section
                                className='cursor-pointer'
                                onClick={() => {
                                  setCurrentImage(item?.image?.url ?? '');
                                  setShowfullImage(true);
                                }}
                              >
                                <Paper p={0} m={0} w={'100%'} h={74} className='overflow-hidden' pos={'relative'}>
                                  <Image
                                    loading='lazy'
                                    className='border-2 border-mainColor object-cover'
                                    fill
                                    style={{ objectFit: 'cover' }}
                                    alt={`Ảnh bổ sung ${index + 1}`}
                                    src={item?.image?.url}
                                  />
                                </Paper>
                              </Card.Section>
                            </Card>
                          </Carousel.Slide>
                        );
                      }
                    })}
              </Carousel>
            </GridCol>
            <GridCol span={{ base: 12, lg: 7 }}>
              <Stack gap='md'>
                <Flex align='center' gap={'xs'}>
                  <Badge className={`${inStock ? 'bg-mainColor' : 'bg-red-500'}`}>
                    {inStock ? 'Còn hàng' : 'Hết hàng'}
                  </Badge>
                  <Rating value={data?.rating} readOnly size='sm' color={'#FFC522'} />
                  <Text size='xs' c='dimmed'>
                    {data?.totalRating} đánh giá
                  </Text>
                </Flex>
                <Link href={`/san-pham/${data?.tag}`} onClick={onClose}>
                  <Text
                    fw={700}
                    className='cursor-pointer text-3xl text-black transition-all duration-200 ease-in-out hover:text-mainColor dark:text-dark-text'
                  >
                    {data?.name || 'Súp bông tuyết'}
                  </Text>
                </Link>

                <Group gap={5}>
                  <Text className='text-black dark:text-dark-text' fw={700} size='sm'>
                    Mã sản phẩm:
                  </Text>
                  <Text className='text-mainColor' fw={700} size='sm'>
                    #{data?.id || 'asd15as5d465as65d465a16198'}
                  </Text>
                </Group>

                <Group>
                  <Group align='end'>
                    {discount && (
                      <Text size='md' c={'dimmed'} td='line-through'>
                        {formatPriceLocaleVi(price || 0)}
                      </Text>
                    )}
                    <Text fw={700} className='text-3xl text-subColor'>
                      {formatPriceLocaleVi(price - discount || 0)}
                    </Text>
                  </Group>
                  {discount > 0 && <Badge color='red'>{`-${formatPriceLocaleVi(discount)}`}</Badge>}
                </Group>

                <Card
                  withBorder
                  className='border-0 border-l-2 border-mainColor bg-gray-100 dark:bg-dark-background'
                  p={'xs'}
                  my={'xs'}
                >
                  <Spoiler
                    maxHeight={60}
                    showLabel='Xem thêm'
                    hideLabel='Ẩn'
                    classNames={{
                      control: 'text-sm font-bold text-mainColor'
                    }}
                  >
                    <Text size='sm'>{data?.description || `Không có nội dung.`}</Text>
                  </Spoiler>
                </Card>

                <Flex align='flex-end' gap={'md'}>
                  <Group gap='xs'>
                    <NumberInput
                      label={
                        <Text size='sm' fw={700}>
                          Số lượng:
                        </Text>
                      }
                      clampBehavior='strict'
                      value={quantity}
                      onChange={(value: any) => setQuantity(value)}
                      thousandSeparator=','
                      min={0}
                      max={99}
                      style={{ width: '80px' }}
                    />
                  </Group>
                  <Group gap='xs'>
                    <Select
                      disabled
                      label={
                        <Text size='sm' fw={700}>
                          Kích cỡ:
                        </Text>
                      }
                      searchable
                      placeholder='Chọn'
                      data={['1 người ăn', '2 người ăn', '3 người ăn', '5 người ']}
                    />
                  </Group>
                  <ButtonAddToCart
                    item={{
                      product: {
                        id: data?.id,
                        price,
                        discount,
                        name: data?.name,
                        thumbnail
                      },
                      quantity
                    }}
                    style={{
                      children: 'Mua hàng',
                      size: 'md',
                      fullWidth: true
                    }}
                    handleAfterAdd={onClose}
                    notifySuccess={{
                      title: 'Cập nhật giỏ hàng thành công',
                      message: 'Sản phẩm đã được thêm vào giỏ hàng. Có thể truy cập giỏ hàng để hoàn tất thanh toán.'
                    }}
                  />
                </Flex>
                <Stack gap={5}>
                  <Text c={'dimmed'} size='sm'>
                    Thương hiệu: Phụng Food Việt Nam
                  </Text>
                  <Text c={'dimmed'} size='sm'>
                    Loại sản phẩm: {data?.subCategory?.name || 'Món tráng miệng'}
                  </Text>
                  <Text c={'dimmed'} size='sm'>
                    Khuyến mãi: <b className='text-red-500'>giảm {formatPriceLocaleVi(discount)}</b>
                  </Text>
                  <Text c={'dimmed'} size='sm'>
                    Đã bán: <b className='text-red-500'>{data?.soldQuantity || 0}</b> sản phẩm
                  </Text>
                </Stack>
                <ShareSocials pathname={`san-pham/${data?.tag || ''}`} type='detail' />
              </Stack>
            </GridCol>
          </Grid>
        )}
      </Modal>

      <ImageZoomModal
        activeImage={{
          src: currentImage,
          alt: 'Ảnh chính'
        }}
        gallery={gallery?.imageForEntities?.map(item => ({ src: item?.image?.url || '', alt: 'Ảnh mô tả' })) || []}
        isOpen={showfullImage}
        onClose={() => setShowfullImage(false)}
      />
    </>
  );
}

export default ModalProductDetails;
