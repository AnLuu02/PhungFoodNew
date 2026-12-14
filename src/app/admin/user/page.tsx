import { Box, Button, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { Metadata } from 'next';
import { CreateUserButton } from '~/app/admin/user/components/button';
import TableUser from '~/app/admin/user/components/tables/table-user';
import { buildSortStandard } from '~/lib/helpers/builders/build-sort-standard';
import { DirectUserSortField } from '~/server/modules/user';
import { UserRole } from '~/shared';
import { api, HydrateClient } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Quản lý người dùng '
};

export default async function UserManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
    sort?: string;
    status?: string;
    role?: string;
  };
}) {
  const s = searchParams?.s || '';
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';
  const sort = buildSortStandard<DirectUserSortField>(searchParams?.sort);
  const status = searchParams?.status ? (searchParams?.status as 'active' | 'inactive') : undefined;
  const role = searchParams?.role ? searchParams?.role : undefined;

  await Promise.allSettled([
    api.User.admin.list.prefetch({
      page: +page,
      limit: +limit,
      search: s,
      status,
      role: (Array.isArray(role) ? role : [role]) as (keyof typeof UserRole)[],
      sort,
      view: 'safe'
    }),
    api.User.admin.list.prefetch({ isAll: true, view: 'safe' })
  ]);

  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'} mb={'md'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý người dùng
            </Title>
            <Text size='sm' c={'dimmed'}>
              Danh sách tất cả người dùng trong hệ thống PhungFood
            </Text>
          </Box>
          <Group>
            <Button
              component='a'
              download
              target='_self'
              variant='outline'
              href={`/api/export/xlsx?type=users&limit=${limit}&page=${page}&s=${s}`}
              leftSection={<IconDownload size={16} />}
            >
              Export dữ liệu
            </Button>
            <CreateUserButton />
          </Group>
        </Flex>

        <TableUser />
      </Stack>
    </HydrateClient>
  );
}
