'use client';

import { Badge, Box, Group, Highlight, Spoiler, Text, Tooltip } from '@mantine/core';
import { DeleteProductButton, UpdateProductButton } from '~/app/admin/product/components/button';
import CustomPagination from '~/components/common/pagination';
import PageSizeSelector from '~/components/common/per-page';
import { formatDateViVN, formatPriceLocaleVi } from '~/lib/utils/format';

import { ActionIcon, Card, Divider, Flex, Paper, Select, SimpleGrid, Stack, Title } from '@mantine/core';
import { IconCheese, IconCircleCheck, IconGardenCartOff, IconTruckDelivery } from '@tabler/icons-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { ImageIncludeAction } from '~/components/image/image-include-action';
import { SearchInput } from '~/components/search/search-input';
import { CardSkeleton } from '~/components/web/cards/card-skeleton';
import { toNumber } from '~/lib/utils/number';
import { randomColorHex } from '~/lib/utils/random-color-hex';
import { CategorySafe, EntityType, ImageType, StatusImageAction, UploadImageFormValues } from '~/shared';
import { ProductDetail } from '~/shared/types/trpc/product.types';
import { api } from '~/trpc/react';

const thumbnailFromList = (product: ProductDetail): UploadImageFormValues => {
  const thumbnail = (product?.imageForEntities ?? []).find(i => i.type === ImageType.THUMBNAIL);
  return {
    id: thumbnail?.id,
    type: ImageType.THUMBNAIL,
    entityType: EntityType.PRODUCT,
    entityId: product?.id,
    status: StatusImageAction.EXISTING,
    altText: product?.thumbnailAltText ?? thumbnail?.image?.altText ?? 'Ảnh mô tả sản phẩm ' + product.name,
    image: {
      url: thumbnail?.image?.url ?? '',
      publicId: thumbnail?.image?.publicId ?? '',
      status: StatusImageAction.EXISTING
    }
  };
};

export default function TableProduct() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);

  const s = searchParams.get('s') || '';
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '5';
  const status = (searchParams?.get('status') ?? undefined) as 'active' | 'inactive' | undefined;

  const { data: categoryData, isLoading } = api.Category.list.useQuery({ isAll: true, sort: [], view: 'safe' });
  const { data: dataClient, isLoading: isLoadingProduct } = api.Product.list.useQuery({
    page: +page,
    limit: +limit,
    search: s,
    view: 'detail',
    status,
    sort: []
  });
  const { data: summary } = api.Product.admin.getSummary.useQuery();
  const currentItems = (dataClient?.items || []) as ProductDetail[];
  const categories = (categoryData?.items ?? []) as CategorySafe[];
  const dataFilter = useMemo(() => {
    if (!summary) return [];

    return [
      {
        label: 'Tổng số sản phẩm',
        value: summary.total,
        icon: IconCheese,
        color: '#446DAE'
      },
      {
        label: 'Khả dụng',
        value: summary.active,
        icon: IconCircleCheck,
        color: '#499764'
      },
      {
        label: 'Tạm ẩn',
        value: summary.inactive,
        icon: IconGardenCartOff,
        color: '#C0A453'
      },
      {
        label: 'Đã bán',
        value: summary.purchased,
        icon: IconTruckDelivery,
        color: '#CA041D'
      }
    ];
  }, [summary]);

  const utils = api.useUtils();
  useEffect(() => {
    if (dataClient?.pagination?.hasNext) {
      void utils.Product.list.prefetch({ page: +page + 1, limit: +limit, search: s, view: 'detail', sort: [] });
    }
  }, [page]);

  return (
    <>
      <SimpleGrid cols={4}>
        {dataFilter?.map(item => {
          const IconR = item.icon;
          return (
            <Card style={{ backgroundColor: item.color + 10 }} shadow='md' pos={'relative'} key={item.label} p={'md'}>
              <Flex align={'center'} gap={'md'}>
                <ActionIcon variant='light' size={'xl'} color={item.color}>
                  <IconR size={20} />
                </ActionIcon>
                <Box>
                  <Title order={6} className='font-quicksand'>
                    {item.label}
                  </Title>
                  <Title order={3} className='font-quicksand'>
                    {item.value}
                  </Title>
                </Box>
              </Flex>
            </Card>
          );
        })}
      </SimpleGrid>
      <Paper withBorder shadow='md' p={'md'}>
        <Group justify='space-between'>
          <SearchInput w={500} />
          <Group>
            <Select
              allowDeselect={false}
              value={searchParams.get('status') || 'all'}
              onChange={value => {
                if (value === 'all') params.delete('status');
                else {
                  params.set('status', value as string);
                  params.delete('page');
                }
                const url = `${location.pathname}?${params.toString()}`;
                router.push(url, { scroll: false });
              }}
              data={[
                { value: 'all', label: 'Tất cả trạng thái' },
                { value: 'active', label: 'Hoạt động' },
                { value: 'inactive', label: 'Không hoạt động' }
              ]}
            />
            <Select
              allowDeselect={false}
              value={searchParams.get('s') || 'all'}
              disabled={isLoading}
              onChange={value => {
                if (value === 'all') params.delete('s');
                else {
                  params.set('s', value as string);
                  params.delete('page');
                }
                const url = `${location.pathname}?${params.toString()}`;
                router.push(url, { scroll: false });
              }}
              data={[
                { value: 'all', label: 'Tất cả danh mục' },
                ...categories.map(item => ({ value: item.tag, label: item.name }))
              ]}
              nothingFoundMessage='Không tìm thấy'
            />
          </Group>
        </Group>
      </Paper>
      <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing='md'>
        {isLoadingProduct ? (
          [0, 0, 0, 0, 0, 0].map((_, index) => <CardSkeleton key={index} />)
        ) : currentItems.length > 0 ? (
          currentItems.map(item => {
            const initThumbnailUpload = thumbnailFromList(item);
            return (
              <Paper
                key={item.id}
                withBorder
                radius='xl'
                p='md'
                className='bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:bg-dark-card'
              >
                <Group justify='space-between' align='flex-start' wrap='nowrap'>
                  <Group align='flex-start' wrap='nowrap'>
                    {/* <Avatar
                      src={item?.thumbnailUrl || '/images/jpg/empty-300x240.jpg'}
                      alt={item.name}
                      size={64}
                      radius='md'
                    /> */}

                    <ImageIncludeAction
                      key={item.id}
                      onSuccess={() => {
                        utils.Product.list.invalidate();
                      }}
                      init={initThumbnailUpload}
                      w={64}
                      h={64}
                      radius='md'
                    />

                    <Stack gap={4}>
                      <Highlight size='sm' fw={700} highlight={s}>
                        {item.name}
                      </Highlight>

                      <Text size='sm' fw={700} c='primary'>
                        {formatPriceLocaleVi(toNumber(item.price, 0))}
                      </Text>

                      <Text size='xs' c='dimmed'>
                        {formatDateViVN(item.createdAt)}
                      </Text>
                    </Stack>
                  </Group>

                  <Group gap={6} wrap='nowrap'>
                    <UpdateProductButton product={item} />
                    <DeleteProductButton id={item.id} />
                  </Group>
                </Group>

                <Divider my='sm' />

                <Stack gap='sm'>
                  <Group justify='space-between'>
                    <Group gap='xs'>
                      <Text size='xs' c='dimmed' fw={600}>
                        Danh mục:
                      </Text>

                      <Tooltip label={item.subCategory?.name}>
                        <Badge color='green'>{item.subCategory?.name}</Badge>
                      </Tooltip>
                    </Group>
                    <Group gap='xs'>
                      <Text size='xs' c='dimmed' fw={600}>
                        Tồn kho:
                      </Text>

                      <Text size='xs' c='red' fw={700}>
                        {item?.availableQuantity ?? 0}
                      </Text>
                    </Group>
                  </Group>

                  <Group justify='space-between'>
                    <Group gap='xs'>
                      <Text size='xs' c='dimmed' fw={600}>
                        Trạng thái:
                      </Text>

                      <Tooltip label={item.isActive ? 'Hoạt động' : 'Tạm ẩn'}>
                        <Badge color={item.isActive ? '' : 'red'}>{item.isActive ? 'Hoạt động' : 'Tạm ẩn'}</Badge>
                      </Tooltip>
                    </Group>
                    <Group gap='xs'>
                      <Text size='xs' c='dimmed' fw={600}>
                        Đã bán:
                      </Text>

                      <Text size='xs' c='red' fw={700}>
                        {item?.soldQuantity ?? 0}
                      </Text>
                    </Group>
                  </Group>

                  <Stack gap={6}>
                    <Text size='xs' c='dimmed' fw={600}>
                      Nguyên liệu
                    </Text>

                    <Group gap={6}>
                      {item?.materials?.length > 0 ? (
                        item?.materials?.map((i, index: number) => (
                          <Tooltip label={i?.name} key={i?.id}>
                            <Badge bg={randomColorHex(index + 20)}>{i?.name}</Badge>
                          </Tooltip>
                        ))
                      ) : (
                        <Text size='sm' c='dimmed'>
                          Đang cập nhật
                        </Text>
                      )}
                    </Group>
                  </Stack>

                  <Stack gap={6}>
                    <Text size='xs' c='dimmed' fw={600}>
                      Mô tả
                    </Text>

                    <Spoiler
                      maxHeight={60}
                      showLabel='Xem thêm'
                      hideLabel='Ẩn'
                      classNames={{
                        control: 'text-sm font-bold text-mainColor'
                      }}
                    >
                      <Highlight size='sm' highlight={s}>
                        {item.description || 'Đang cập nhật.'}
                      </Highlight>
                    </Spoiler>
                  </Stack>
                </Stack>
              </Paper>
            );
          })
        ) : (
          <Paper withBorder radius='lg' p='xl' className='col-span-full bg-gray-100 text-center dark:bg-dark-card'>
            <Text size='md' c='dimmed'>
              Không có bản ghi phù hợp.
            </Text>
          </Paper>
        )}
      </SimpleGrid>

      <Group justify='space-between' align='center' my={'md'}>
        <PageSizeSelector />
        <CustomPagination totalPages={dataClient?.pagination?.totalPages || 1} />
      </Group>
    </>
  );
}
