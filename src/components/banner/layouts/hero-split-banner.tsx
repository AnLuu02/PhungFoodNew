import Image from 'next/image';
import type { CSSProperties } from 'react';

import { Box, Flex, Paper, SimpleGrid, Text } from '@mantine/core';
import Link from 'next/link';
import { BannerContent, BannerLayoutProps, HeroSplitSettings } from '~/shared';

export function HeroSplitBanner({ section }: BannerLayoutProps) {
  const item = section.items[0];
  if (!item) return null;

  const settings = section.settings as HeroSplitSettings;
  const content = item.content as BannerContent;

  const contentFirst = settings.contentPosition === 'left';

  const gridStyle = {
    minHeight: settings.minHeight,
    background: settings.background,
    borderRadius: settings.borderRadius,
    gridTemplateColumns: contentFirst
      ? `${settings.contentWidth}% ${100 - settings.contentWidth}%`
      : `${100 - settings.contentWidth}% ${settings.contentWidth}%`
  } as CSSProperties;

  return (
    <section className='mx-auto w-full max-w-7xl px-4'>
      <div className='grid grid-cols-1 overflow-hidden md:grid-cols-2' style={gridStyle}>
        <div className={`relative min-h-64 ${contentFirst ? 'md:order-2' : 'md:order-1'}`}>
          {item.thumbnailUrl && (
            <Image
              src={item.thumbnailUrl}
              alt={item.altText}
              fill
              sizes='(max-width: 768px) 100vw, 60vw'
              className='object-cover'
            />
          )}
        </div>

        <div className={`relative flex items-center p-8 md:p-12 lg:p-16 ${contentFirst ? 'md:order-1' : 'md:order-2'}`}>
          {settings.overlay && <div className='absolute inset-0 bg-black/10' />}

          <div className='relative z-10 max-w-xl'>
            {content?.eyebrow && (
              <p className='mb-3 text-sm font-semibold uppercase tracking-widest'>{content.eyebrow}</p>
            )}

            {content?.title && <h2 className='text-3xl font-bold leading-tight md:text-4xl'>{content.title}</h2>}

            {content?.description && <p className='mt-5 leading-relaxed text-gray-600'>{content.description}</p>}

            {content?.buttonText && content.buttonUrl && (
              <a
                href={content.buttonUrl}
                className='mt-7 inline-flex rounded-lg bg-black px-6 py-3 font-semibold text-white hover:bg-gray-800'
              >
                {content.buttonText}
              </a>
            )}
          </div>
        </div>
      </div>

      <Box mt='md'>
        <SimpleGrid cols={{ base: 3, sm: 3, md: 6 }} spacing={{ base: 'xs', sm: 'md' }}>
          {[
            { icon: '🍽️', title: 'Gọi món', href: '/thuc-don' },
            { icon: '👨‍🍳', title: 'Tư vấn' },
            { icon: '📍', title: 'Vị trí', href: '/lien-he' },
            { icon: '🛒', title: 'Đơn hàng', href: '/don-hang-cua-toi' },
            { icon: '📜', title: 'Chính sách', href: '/chinh-sach' },
            { icon: '⭐', title: 'Đánh giá' }
          ].map((service, index) => (
            <Link
              href={service.href || ''}
              key={service.href}
              className='animate-fadeUp'
              style={{ animationDuration: `${index * 0.05 + 0.5}s` }}
            >
              <Paper
                className='flex cursor-pointer items-center justify-center bg-gray-100 transition-shadow hover:scale-105 hover:shadow-md dark:bg-dark-background dark:text-dark-text'
                h={'100%'}
                shadow='xs'
                py={'xs'}
              >
                <Flex align={'center'} gap={'xs'}>
                  <Text className='text-[1rem] sm:text-[1.5rem]'>{service.icon}</Text>
                  <Text fw={700} className='text-xs text-gray-800 dark:text-gray-500 sm:text-base'>
                    {service.title}
                  </Text>
                </Flex>
              </Paper>
            </Link>
          ))}
        </SimpleGrid>
      </Box>
    </section>
  );
}
