'use ';
import { Paper } from '@mantine/core';
import Image from 'next/image';
import Link from 'next/link';
import { BannerSectionDetail } from '~/shared';

export const BannerCard = ({ item, index }: { item: BannerSectionDetail['items'][number]; index: number }) => {
  return (
    <Paper
      w={'100%'}
      h={'100%'}
      className='relative animate-fadeUp overflow-hidden'
      style={{ animationDuration: `${index * 0.05 + 0.5}s` }}
    >
      <Link href={'/thuc-don'}>
        <Image
          style={{ objectFit: 'cover' }}
          src={item?.thumbnail?.url || '/images/jpg/empty-300x240.jpg'}
          alt={item.altText}
          fill
        />
      </Link>
    </Paper>
  );
};
