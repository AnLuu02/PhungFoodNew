'use client';

import { Box, Group, Paper, Stack, Text } from '@mantine/core';
import { IconActivity, IconAlertCircle, IconCalendar } from '@tabler/icons-react';

import dayjs from 'dayjs';
import { useSearchParams } from 'next/navigation';
import { ActivityItem } from '~/app/admin/activities/components/activity-item';
import ActivityItemSkeleton from '~/app/admin/activities/components/activity-item-skeleton';
import { ActivityFilters } from '~/app/admin/activities/page';
import CustomPagination from '~/components/common/pagination';
import PageSizeSelector from '~/components/common/per-page';
import { ActivityLogSafe } from '~/shared';
import { api } from '~/trpc/react';

export const ActivityFeed = ({
  filters,
  checkedList,
  onSeleted
}: {
  filters: ActivityFilters;
  checkedList: string[];
  onSeleted: (id: string, checked: boolean) => void;
}) => {
  const searchParams = useSearchParams();
  const s = searchParams.get('s') ?? undefined;
  const page = Number(searchParams.get('page') ?? 1);
  const limit = Number(searchParams.get('limit') ?? 20);

  const { data, isLoading, error } = api.Activity.list.useQuery({
    page,
    limit,
    search: s,
    filters,
    sort: [],
    view: 'safe'
  });

  if (isLoading)
    return (
      <Stack gap='lg'>
        {[1, 2, 3].map(item => (
          <ActivityItemSkeleton key={item} />
        ))}
      </Stack>
    );

  if (error)
    return (
      <Paper className='flex items-center gap-2 border border-red-200 bg-red-50 p-4 text-red-700'>
        <IconAlertCircle size={18} />
        {error.message}
      </Paper>
    );

  const logs = (data?.items ?? []) as ActivityLogSafe[];

  if (!logs.length)
    return (
      <Box className='py-12 text-center'>
        <IconActivity className='mx-auto mb-4 text-gray-300' size={40} />
        <Text c='dimmed'>Không tìm thấy hoạt động nào</Text>
      </Box>
    );

  const grouped = logs.reduce((acc: Record<string, ActivityLogSafe[]>, log) => {
    const key = dayjs(log.createdAt).format('YYYY-MM-DD');
    if (!acc[key]) acc[key] = [];
    acc[key].push(log);
    return acc;
  }, {});

  return (
    <Stack gap='lg'>
      {Object.entries(grouped).map(([date, items]) => (
        <Box key={date}>
          <Group gap='xs' mb='sm'>
            <IconCalendar size={16} />
            <Text size='sm' fw={600}>
              {dayjs(date).format('dddd, MMMM D, YYYY')}
            </Text>
          </Group>

          <Stack gap={4}>
            {items.map(log => (
              <ActivityItem
                key={log.id}
                log={log}
                checked={checkedList.includes(log?.id)}
                onCheckboxChange={onSeleted}
              />
            ))}
          </Stack>
        </Box>
      ))}
      <Group justify='space-between' align='center' my={'md'}>
        <PageSizeSelector />
        <CustomPagination totalPages={data?.pagination?.totalPages || 1} />
      </Group>
    </Stack>
  );
};
