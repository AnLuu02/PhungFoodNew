import { Box, Button, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { Metadata } from 'next';
import { CreateProductButton } from '~/app/admin/product/components/button';
import TableProduct from '~/app/admin/product/components/tables/table-product';
import { api, HydrateClient } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Quản lý sản phẩm '
};
export default async function ProductManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
    status?: string;
  };
}) {
  const s = searchParams?.s || '';
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';
  const status = searchParams?.status as 'active' | 'inactive' | undefined;
  await Promise.allSettled([
    api.Product.admin.getSummary.prefetch(),
    api.Product.list.prefetch({
      page: +page,
      limit: +limit,
      search: s,
      view: 'detail',
      status,
      sort: []
    })
  ]);

  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'} mb={'md'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý sản phẩm
            </Title>
            <Text size='sm' c={'dimmed'}>
              Danh sách tất cả sản phẩm trong hệ thống PhungFood
            </Text>
          </Box>
          <Group>
            <Button
              component='a'
              download
              target='_self'
              variant='outline'
              href={`/api/export/xlsx?type=products&limit=${limit}&page=${page}&s=${s}`}
              leftSection={<IconDownload size={16} />}
            >
              Export dữ liệu
            </Button>
            <CreateProductButton />
          </Group>
        </Flex>

        <TableProduct />
      </Stack>
    </HydrateClient>
  );
}
