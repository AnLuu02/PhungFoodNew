'use client';

import { Button } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';
import { useMemo } from 'react';
import { formatMinutesToTimeDisplay } from '~/lib/helpers/ui/minutes-to-timeOfDay';
import { RestaurantDetail } from '~/shared/types/trpc/restaurant.types';

export const TimeOpeningRestaurant = ({ restaurant }: { restaurant: RestaurantDetail }) => {
  const timeOpen = useMemo(() => {
    const timeIndex = new Date().getDay();
    const timeOpens = restaurant?.openingHours ?? [];
    const timeOpen = timeOpens.find(item => item?.dayOfWeek === timeIndex);
    return {
      ...timeOpen,
      timeIndex
    };
  }, [restaurant]);

  return (
    <>
      <Button
        size='xs'
        radius='xl'
        variant='transparent'
        className='hover:text-subColor'
        leftSection={<IconClock size={16} />}
        classNames={{
          root: `font-quicksand hover:text-subColor ${!timeOpen?.isClosed ? 'text-white' : 'text-subColor'}`
        }}
      >
        {!timeOpen?.isClosed && timeOpen?.openTime && timeOpen?.closeTime
          ? `MỞ CỬA: ${formatMinutesToTimeDisplay(timeOpen?.openTime)} ĐẾN ${formatMinutesToTimeDisplay(timeOpen?.closeTime)}`
          : `ĐÃ ĐÓNG CỬA`}
      </Button>
    </>
  );
};
