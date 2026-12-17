'use client';

import { Box, Flex, Paper, Text, Title } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';
import { useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { OpeningTabItems } from '~/app/admin/settings/components/sections/information/items/opening-tab-items';
import { OpeningHourSafe } from '~/server/modules/restaurant/opening-hours';
export function OpeningHourTab() {
  const { control } = useFormContext();
  const openingHours = useWatch({ control, name: 'openingHours' }) as OpeningHourSafe[];
  const hours = useMemo(() => {
    return openingHours?.sort((item1, item2) => item1?.dayOfWeek - item2?.dayOfWeek) || [];
  }, [openingHours]);
  return (
    <Paper shadow='md' p={'lg'} className='bg-gray-100 dark:bg-dark-card'>
      <Flex align={'center'} justify={'space-between'}>
        <Box mb={'xl'}>
          <Title order={4} className='flex items-center gap-2 font-quicksand'>
            <IconClock className='h-5 w-5' />
            Giờ hoạt động
          </Title>
          <Text fw={600} size={'sm'} c={'dimmed'}>
            Đặt thời gian mở và đóng cửa của nhà hàng của bạn cho mỗi ngày
          </Text>
        </Box>
      </Flex>
      <Box className='space-y-4'>
        {hours.map((item, index: number) => (
          <OpeningTabItems key={item?.id + item?.viNameDay} item={item} index={index} />
        ))}
      </Box>
    </Paper>
  );
}
