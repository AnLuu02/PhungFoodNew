'use client';

import { ActionIcon, Box, Card, Flex, Group, Paper, Select, SimpleGrid, Title } from '@mantine/core';
import { IconActivity, IconAlertTriangle, IconCircleCheck, IconGift } from '@tabler/icons-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import CardVoucher from '~/app/admin/voucher/components/card-voucher';
import { UpdateVoucherModal } from '~/app/admin/voucher/components/modals/update-voucher-modal';
import { ViewVoucherModal } from '~/app/admin/voucher/components/modals/view-voucher-modal';
import Empty from '~/components/common/empty';
import CustomPagination from '~/components/common/pagination';
import PageSizeSelector from '~/components/common/per-page';
import { ModalUpsertSkeleton } from '~/components/forms/modal-upsert-skeleton';
import { SearchInput } from '~/components/search/search-input';
import { STATUS_FILTER_VOUCHER } from '~/shared/constants/voucher.constants';
import { VoucherSafe } from '~/shared/types/trpc/voucher.types';
import { api } from '~/trpc/react';

type StatusFilterVoucher = typeof STATUS_FILTER_VOUCHER;

export default function VoucherClient() {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const router = useRouter();

  const s = searchParams.get('s') || '';
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') ?? '5';
  const status = searchParams?.getAll('status') as (keyof typeof STATUS_FILTER_VOUCHER)[];
  const type = (searchParams?.get('type') ?? undefined) as 'PERCENTAGE' | 'FIXED' | undefined;
  const { data, isLoading } = api.Voucher.list.useQuery({
    page: +page,
    limit: +limit,
    search: s,
    status,
    type,
    view: 'safe'
  });
  const { data: summary } = api.Voucher.admin.getSummary.useQuery();
  const [selectedPromotion, setSelectedPromotion] = useState<{
    type: 'edit' | 'view';
    data: VoucherSafe;
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState<keyof StatusFilterVoucher>('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const vouchers = (data?.items || []) as VoucherSafe[];

  const dataFilter = useMemo(() => {
    if (!summary) return [];

    return [
      {
        label: 'Tổng số khuyến mãi',
        value: summary.total,
        icon: IconGift,
        color: '#446DAE'
      },
      {
        label: 'Khả dụng',
        value: summary.active,
        icon: IconCircleCheck,
        color: '#499764'
      },
      {
        label: 'Đã được dùng',
        value: summary.usaged,
        icon: IconActivity,
        color: '#C0A453'
      },
      {
        label: 'Hết hạn',
        value: summary.expired,
        icon: IconAlertTriangle,
        color: '#CA041D'
      }
    ];
  }, [summary]);

  const utils = api.useUtils();
  useEffect(() => {
    if (data?.pagination?.hasNext) {
      void utils.Voucher.list.prefetch({
        page: +page + 1,
        limit: +limit,
        search: s,
        status,
        type,
        view: 'safe'
      });
    }
  }, [page]);

  return (
    <>
      <SimpleGrid cols={4}>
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
              value={statusFilter}
              onChange={value => {
                if (value) {
                  setStatusFilter(value as typeof statusFilter);
                  params.set('status', value.toString());
                  if (value === 'all') params.delete('status');
                  params.delete('page');
                  router.push(`${window.location.pathname}?${params.toString()}`, { scroll: false });
                }
              }}
              placeholder='Status'
              data={Object.values(STATUS_FILTER_VOUCHER)}
            />

            <Select
              value={typeFilter}
              allowDeselect={false}
              onChange={value => {
                if (value) {
                  setTypeFilter(value as string);
                  params.set('type', value);
                  if (value === 'all') params.delete('type');
                  params.delete('page');
                  router.push(`${window.location.pathname}?${params.toString()}`, { scroll: false });
                }
              }}
              placeholder='Type'
              data={[
                { value: 'all', label: 'Tất cả loại' },
                {
                  value: 'percentage',
                  label: 'Phần trăm'
                },
                {
                  value: 'fixed',
                  label: 'Tiền mặt'
                }
              ]}
            />
          </Group>
        </Group>
      </Paper>
      {isLoading ? (
        <ModalUpsertSkeleton />
      ) : vouchers.length === 0 ? (
        <Empty hasButton={false} title='Không có kết quả phù hợp' content='' />
      ) : (
        <SimpleGrid cols={3}>
          {vouchers.map((promotion: VoucherSafe) => {
            return (
              <CardVoucher key={promotion.id} promotion={promotion} s={s} setSelectedPromotion={setSelectedPromotion} />
            );
          })}
        </SimpleGrid>
      )}
      <Group justify='space-between' align='center' my={'md'}>
        <PageSizeSelector />
        <CustomPagination totalPages={data?.pagination?.totalPages || 1} />
      </Group>
      <ViewVoucherModal selectedPromotion={selectedPromotion} setSelectedPromotion={setSelectedPromotion} />
      <UpdateVoucherModal selectedPromotion={selectedPromotion} setSelectedPromotion={setSelectedPromotion} />
    </>
  );
}
