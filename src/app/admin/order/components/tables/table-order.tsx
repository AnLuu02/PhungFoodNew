'use client';

import { Badge, Box, Divider, Group, Highlight, Paper, Stack, Text } from '@mantine/core';
import { IconBellPause, IconCircleCheck, IconSum, IconTruckDelivery, IconXboxX } from '@tabler/icons-react';
import {
  CopyOrderButton,
  DeleteOrderButton,
  HandleStateOrderButton,
  SendMessageOrderButton,
  SendOrderButton,
  UpdateOrderButton
} from '~/app/admin/order/components/button';
import CustomPagination from '~/components/common/pagination';
import PageSizeSelector from '~/components/common/per-page';
import { getStatusInfo, ORDER_STATUS_UI } from '~/lib/helpers/order/status-order';
import { formatPriceLocaleVi } from '~/lib/utils/format';

import { ActionIcon, Card, Flex, Select, SimpleGrid, Title } from '@mantine/core';
import { OrderStatus } from '@prisma/client';
import dayjs from 'dayjs';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { CommonSkeleton } from '~/components/loading/loading-skeleton';
import { SearchInput } from '~/components/search/search-input';
import { buildSortStandard } from '~/lib/helpers/builders/build-sort-standard';
import { toNumber } from '~/lib/utils/number';
import { DirectOrderSortField } from '~/server/modules/order';
import { OrderDetail } from '~/shared/types/trpc/order.types';
import { api } from '~/trpc/react';

export default function TableOrder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);

  const s = searchParams?.get('s') || '';
  const page = searchParams?.get('page') || '1';
  const limit = searchParams?.get('limit') ?? '5';
  const status = (searchParams?.get('status') as OrderStatus | null) ?? undefined;

  const sort = buildSortStandard<DirectOrderSortField>(searchParams?.getAll('sort'));

  const { data: dataClient, isLoading } = api.Order.list.useQuery({
    page: +page,
    limit: +limit,
    search: s,
    status,
    sort,
    view: 'detail'
  });
  const { data: summary } = api.Order.admin.getSummary.useQuery();
  const currentItems = (dataClient?.items || []) as OrderDetail[];
  const dataFilter = useMemo(() => {
    if (!summary) return [];

    const summaryMap = new Map(summary.byStatus.map(bs => [bs.status, bs]));

    return [
      {
        label: 'Tổng số đơn hàng',
        value: summary.total,
        icon: IconSum,
        color: '#446DAE'
      },
      {
        label: 'Hoàn thành',
        value: summaryMap.get(OrderStatus.COMPLETED)?.count ?? 0,
        icon: IconCircleCheck,
        color: '#499764'
      },
      {
        label: 'Vận chuyển',
        value: summaryMap.get(OrderStatus.SHIPPING)?.count ?? 0,
        icon: IconTruckDelivery,
        color: '#C0A453'
      },
      {
        label: 'Chờ xác nhận',
        value: summaryMap.get(OrderStatus.PENDING)?.count ?? 0,
        icon: IconBellPause,
        color: '#F16329'
      },

      {
        label: 'Đã hủy',
        value: summaryMap.get(OrderStatus.CANCELLED)?.count ?? 0,
        icon: IconXboxX,
        color: '#CA041D'
      }
    ];
  }, [summary]);

  const utils = api.useUtils();
  useEffect(() => {
    if (dataClient?.pagination?.hasNext) {
      void utils.Order.list.prefetch({ page: +page + 1, limit: +limit, search: s, status, sort, view: 'detail' });
    }
  }, [page]);

  return (
    <>
      <SimpleGrid cols={5}>
        {dataFilter?.map((item, index) => {
          const IconR = item.icon;
          return (
            <Card shadow='md' pos={'relative'} key={item.label} p={'md'} style={{ backgroundColor: item.color + 10 }}>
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
            <PageSizeSelector />
            <Select
              allowDeselect={false}
              placeholder='Status'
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
                ...ORDER_STATUS_UI.map(item => ({
                  value: item.key,
                  label: item.label
                }))
              ]}
            />

            <Select
              allowDeselect={false}
              placeholder='Sắp xếp'
              value={searchParams.get('sort') || 'all'}
              onChange={value => {
                if (value === 'all') params.delete('sort');
                else {
                  params.set('sort', value as string);
                  params.delete('page');
                }
                const url = `${location.pathname}?${params.toString()}`;
                router.push(url, { scroll: false });
              }}
              data={[
                { value: 'all', label: 'Tất cả' },
                { value: 'finalAmount-asc', label: 'Tổng đơn tăng dần' },
                { value: 'finalAmount-desc', label: 'Tổng đơn giảm dần' }
              ]}
            />
          </Group>
        </Group>
      </Paper>
      <Stack gap='md'>
        {isLoading ? (
          <CommonSkeleton.Table count={5} />
        ) : currentItems.length > 0 ? (
          currentItems.map(order => {
            const statusInfo = getStatusInfo(order.status as OrderStatus);

            return (
              <Paper
                key={order.id}
                withBorder
                radius='lg'
                p='md'
                className='bg-white shadow-sm transition hover:shadow-md dark:bg-dark-card'
              >
                <Group justify='space-between' align='flex-start' wrap='nowrap'>
                  <Stack gap={6}>
                    <Group gap='xs'>
                      <Text size='xs' c='dimmed'>
                        Mã hóa đơn
                      </Text>

                      <Highlight size='sm' fw={600} highlight={s}>
                        {order.id}
                      </Highlight>
                    </Group>

                    <Group gap='xl' wrap='wrap'>
                      <Stack gap={2}>
                        <Text size='xs' c='dimmed'>
                          Khách hàng
                        </Text>
                        <Highlight size='sm' highlight={s}>
                          {order.user?.name || 'Đang cập nhật'}
                        </Highlight>
                      </Stack>

                      <Stack gap={2}>
                        <Text size='xs' c='dimmed'>
                          Thanh toán
                        </Text>
                        <Highlight size='sm' highlight={s}>
                          {order.payment?.name || 'Đang cập nhật'}
                        </Highlight>
                      </Stack>

                      <Stack gap={2}>
                        <Text size='xs' c='dimmed'>
                          Tổng hóa đơn
                        </Text>
                        <Text size='sm' fw={600}>
                          {formatPriceLocaleVi(toNumber(order?.finalAmount))}
                        </Text>
                      </Stack>

                      <Stack gap={2}>
                        <Text size='xs' c='dimmed'>
                          Ngày tạo
                        </Text>
                        <Text size='sm'>{dayjs(order.createdAt).format('DD-MM-YYYY HH:mm:ss')}</Text>
                      </Stack>
                    </Group>
                  </Stack>

                  <Badge
                    leftSection={<statusInfo.icon size={16} />}
                    variant='light'
                    color={statusInfo.color}
                    style={{ borderColor: statusInfo.color }}
                  >
                    {statusInfo.label}
                  </Badge>
                </Group>

                <Divider my='sm' />

                <Group justify='space-between' align='center' wrap='wrap'>
                  <Group gap='xs'>
                    {order.status === OrderStatus.PENDING && (
                      <HandleStateOrderButton id={order.id} status={OrderStatus.CONFIRMED} title='Xác nhận' />
                    )}

                    {order.status === OrderStatus.CONFIRMED && (
                      <HandleStateOrderButton id={order.id} status={OrderStatus.SHIPPING} title='Giao hàng' />
                    )}

                    {order.status === OrderStatus.SHIPPING && (
                      <HandleStateOrderButton id={order.id} status={OrderStatus.COMPLETED} title='Hoàn thành' />
                    )}

                    {order.status !== OrderStatus.CANCELLED && (
                      <HandleStateOrderButton id={order.id} status={OrderStatus.CANCELLED} title='Hủy đơn' />
                    )}
                  </Group>

                  <Group gap='xs'>
                    <UpdateOrderButton order={order} />
                    <DeleteOrderButton id={order.id} />
                    <CopyOrderButton data={order} />

                    {order?.user && (
                      <SendOrderButton
                        order={{
                          buyerEmail: order?.user?.email ?? 'Đang xử lý',
                          buyerName: order?.user?.name ?? 'Đang xử lý',
                          finalAmount: toNumber(order?.finalAmount),
                          orderId: order?.id ?? 'Đang xử lý',
                          orderStatus: order?.status ?? 'Đang xử lý',
                          paymentDate: order?.transDate ?? 'Đang xử lý',
                          paymentMethod: order?.payment?.name ?? 'Đang xử lý',
                          recipientAddress: order?.delivery?.address?.fullAddress ?? 'Đang xử lý',
                          updatedAt: order?.updatedAt ?? new Date()
                        }}
                      />
                    )}

                    {order.status !== OrderStatus.COMPLETED && order?.user && (
                      <SendMessageOrderButton user={order.user} />
                    )}
                  </Group>
                </Group>
              </Paper>
            );
          })
        ) : (
          <Paper withBorder radius='lg' p='xl' className='bg-gray-100 text-center dark:bg-dark-card'>
            <Text size='md' c='dimmed'>
              Không có bản ghi phù hợp.
            </Text>
          </Paper>
        )}
      </Stack>

      <Group justify='space-between' align='center' my={'md'}>
        <PageSizeSelector />
        <CustomPagination totalPages={dataClient?.pagination?.totalPages || 1} />
      </Group>
    </>
  );
}
