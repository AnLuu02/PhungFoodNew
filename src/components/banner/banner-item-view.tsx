import Image from 'next/image';
import { BannerSectionDetail } from '~/shared';

type Props = {
  item: BannerSectionDetail['items'][number];
  aspectRatio?: string;
  objectFit?: 'cover' | 'contain';
  borderRadius?: number;
  className?: string;
};

export function BannerItemView({
  item,
  aspectRatio = '16/9',
  objectFit = 'cover',
  borderRadius = 12,
  className = ''
}: Props) {
  if (!item.thumbnailUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-gray-200 dark:bg-neutral-800 ${className}`}
        style={{
          aspectRatio,
          borderRadius
        }}
      >
        <div className='absolute inset-0 flex items-center justify-center text-sm text-gray-500'>Chưa có hình ảnh</div>
      </div>
    );
  }

  const content = (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        aspectRatio,
        borderRadius
      }}
    >
      <Image
        src={item.thumbnailUrl}
        alt={item.altText}
        fill
        sizes='(max-width: 768px) 100vw, 1200px'
        className={
          objectFit === 'cover' ? 'object-cover transition-transform duration-500 hover:scale-[1.02]' : 'object-contain'
        }
      />
    </div>
  );

  if (item.linkUrl) {
    return (
      <a href={item.linkUrl} aria-label={item.altText} className='block'>
        {content}
      </a>
    );
  }

  return content;
}
