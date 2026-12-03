import { Box, Button, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { Metadata } from 'next';
import { CreateReviewButton } from '~/app/admin/review/components/button';
import TableReview from '~/app/admin/review/components/tables/table-review';
import { buildSortStandard } from '~/lib/helpers/builders/build-sort-standard';
import { DirectReviewSortField } from '~/server/modules/review';
import { api, HydrateClient } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Quản lý đánh giá'
};

export default async function ReviewManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
    sort?: string | string[];
  };
}) {
  const s = searchParams?.s || '';
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';
  const sort = buildSortStandard<DirectReviewSortField>(searchParams?.sort);

  await Promise.allSettled([
    api.Review.list.prefetch({ isAll: true, view: 'option' }),
    api.Review.list.prefetch({
      page: +page,
      limit: +limit,
      search: s,
      sort,
      view: 'safe'
    })
  ]);

  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý đánh giá
            </Title>
            <Text size='sm' c={'dimmed'}>
              Danh sách tất cả đánh giá trong hệ thống PhungFood
            </Text>
          </Box>
          <Group>
            <Button
              component='a'
              download
              variant='outline'
              target='_self'
              href={`/api/export/xlsx?type=reviews&limit=${limit}&page=${page}&s=${s}`}
              leftSection={<IconDownload size={16} />}
            >
              Export dữ liệu
            </Button>
            <CreateReviewButton />
          </Group>
        </Flex>
        <TableReview />
      </Stack>
    </HydrateClient>
  );
}
