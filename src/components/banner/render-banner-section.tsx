'use client';

import { Box, Flex, Paper, SimpleGrid, Text } from '@mantine/core';
import Link from 'next/link';
import { BannerSectionDetail, SectionType } from '~/shared';
import { MixBannerSection } from './mix-banner-section';

export const RenderBannerSection = ({ banner, type }: { banner: BannerSectionDetail; type: SectionType }) => {
  return (
    <Box>
      <MixBannerSection section={banner} />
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
    </Box>
  );
};
