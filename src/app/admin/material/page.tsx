import { Box, Button, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { Metadata } from 'next';
import { CreateMaterialButton } from '~/app/admin/material/components/button';
import TableMaterial from '~/app/admin/material/components/tables/table-material';
import { api, HydrateClient } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Quản lý nguyên liệu '
};
export default async function MaterialManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
  };
}) {
  const s = searchParams?.s;
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';
  await Promise.allSettled([
    api.Material.list.prefetch({ page: +page, limit: +limit, search: s, view: 'safe', sort: [] }),
    api.Material.admin.getSummary.prefetch()
  ]);
  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý nguyên liệu
            </Title>
            <Text size='sm' c={'dimmed'}>
              Danh sách tất cả nguyên liệu trong hệ thống PhungFood
            </Text>
          </Box>
          <Group>
            <Button
              component='a'
              download
              target='_self'
              variant='outline'
              href={`/api/export/xlsx?type=materials&limit=${limit}&page=${page}&s=${s}`}
              leftSection={<IconDownload size={16} />}
            >
              Export dữ liệu
            </Button>
            <CreateMaterialButton />
          </Group>
        </Flex>

        <TableMaterial />
      </Stack>
    </HydrateClient>
  );
}
