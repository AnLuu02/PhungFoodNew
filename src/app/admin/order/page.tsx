import { Box, Button, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { OrderStatus } from '@prisma/client';
import { IconDownload } from '@tabler/icons-react';
import { Metadata } from 'next';
import { CreateOrderButton, SendMessageAllUserAdvanced } from '~/app/admin/order/components/button';
import TableOrder from '~/app/admin/order/components/tables/table-order';
import { SearchInput } from '~/components/search/search-input';
import { buildSortStandard } from '~/lib/helpers/builders/build-sort-standard';
import { DirectOrderSortField } from '~/server/modules/order';
import { api, HydrateClient } from '~/trpc/server';
export const metadata: Metadata = {
  title: 'Quản lý đơn hàng '
};
export default async function OrderManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
    status?: string;
    sort?: string;
  };
}) {
  const s = searchParams?.s;
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';
  const status = searchParams?.status as OrderStatus | undefined;
  const sort = buildSortStandard<DirectOrderSortField>(searchParams?.sort);

  await Promise.allSettled([
    api.Order.admin.getSummary.prefetch(),
    api.Order.list.prefetch({ page: +page, limit: +limit, search: s, status, sort, view: 'detail' })
  ]);
  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý đơn hàng
            </Title>
            <Text size='sm' c={'dimmed'}>
              Danh sách tất cả hóa đơn trong hệ thống PhungFood
            </Text>
          </Box>
          <Button
            component='a'
            download
            target='_self'
            variant='outline'
            href={`/api/export/xlsx?type=orders&limit=${limit}&page=${page}&s=${s}`}
            leftSection={<IconDownload size={16} />}
          >
            Export dữ liệu
          </Button>
        </Flex>
        <Group justify='end' mb='md'>
          <Group>
            <SearchInput />
            <CreateOrderButton />
            <SendMessageAllUserAdvanced />
          </Group>
        </Group>
        <TableOrder />
      </Stack>
    </HydrateClient>
  );
}
