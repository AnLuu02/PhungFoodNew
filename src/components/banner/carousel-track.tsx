'use client';

import { Carousel } from '@mantine/carousel';
import { Paper } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import { useRef } from 'react';
import { BannerSectionDetail } from '~/shared';

type Props = {
  items: BannerSectionDetail['items'];
  aspectRatio: string;
  borderRadius: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  showArrows?: boolean;
  showDots?: boolean;
  loop?: boolean;
};

export function CarouselTrack({
  items,
  aspectRatio,
  borderRadius,
  autoplay = false,
  autoplayDelay = 5000,
  showArrows = true,
  showDots = true,
  loop = true
}: Props) {
  const autoplayRef = autoplay ? useRef(Autoplay({ delay: autoplayDelay })) : null;

  if (!items.length) return null;

  return (
    <Paper
      className='w-full animate-fadeUp overflow-hidden sm:h-fit'
      m={0}
      p={0}
      style={{ animationDuration: '0.5s' }}
      {...(borderRadius ? { radius: borderRadius } : {})}
    >
      <Carousel
        withControls={showArrows}
        withIndicators={showDots}
        loop={loop}
        align={'start'}
        plugins={[...(autoplay && autoplayRef ? [autoplayRef.current] : [])]}
        nextControlIcon={<IconChevronRight size={20} stroke={2.2} />}
        previousControlIcon={<IconChevronLeft size={20} stroke={2.2} />}
        controlSize={38}
        classNames={{
          root: 'group',
          controls:
            'pointer-events-none px-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:px-5',
          control:
            'pointer-events-auto h-9 w-9 rounded-full border border-white/25 bg-black/35 text-white shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-mainColor hover:bg-mainColor hover:text-white data-[inactive]:pointer-events-none data-[inactive]:opacity-0 sm:h-10 sm:w-10',
          indicators:
            'bottom-3 left-1/2 flex w-fit -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 backdrop-blur-sm transition-all duration-300 sm:bottom-5',
          indicator:
            'h-2 w-2 rounded-full bg-white/60 transition-all duration-300 hover:bg-white data-[active]:!w-7 data-[active]:!bg-mainColor'
        }}
      >
        {items.map(item => (
          <Carousel.Slide key={item.id}>
            <Paper
              m={0}
              p={0}
              style={{
                ...(aspectRatio ? { aspectRatio } : {})
              }}
              className={`relative overflow-hidden ${aspectRatio ? 'h-auto w-full' : 'h-[160px] sm:h-[400px]'}`}
            >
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
}
