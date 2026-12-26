'use client';

import { Carousel } from '@mantine/carousel';
import { Paper } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import { useRef } from 'react';
import { BannerSectionDetail } from '~/shared';

export const BannerCarousel = ({ items }: { items: BannerSectionDetail['items'] }) => {
  const autoplay = useRef(Autoplay({ delay: 5000 }));

  if (!items.length) return null;

  return (
    <Paper
      //   w={{ base: '100%', lg: '66.666667%' }}
      className='w-full animate-fadeUp overflow-hidden sm:h-fit'
      m={0}
      p={0}
      style={{ animationDuration: '0.5s' }}
    >
      <Carousel
        withControls
        withIndicators
        loop
        align={'start'}
        plugins={[autoplay.current]}
        nextControlIcon={<IconChevronRight />}
        previousControlIcon={<IconChevronLeft />}
        controlSize={40}
        color='black'
        classNames={{
          root: 'group duration-200',
          indicators: 'bottom-4 opacity-50 duration-200 group-hover:opacity-100',
          indicator: 'mx-[6px] h-[8px] w-[20px] rounded-full bg-mainColor transition duration-200'
        }}
      >
        {items.map(item => (
          <Carousel.Slide key={item.id}>
            <Paper m={0} p={0} className='relative h-[160px] overflow-hidden sm:h-[400px]'>
              <Image
                style={{ objectFit: 'cover' }}
                src={item.thumbnail?.url || '/images/jpg/empty-300x240.jpg'}
                alt={item.altText}
                fill
              />
            </Paper>
          </Carousel.Slide>
        ))}
      </Carousel>
    </Paper>
  );
};
