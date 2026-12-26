import { BannerSectionDetail } from '~/shared';
import { BannerCard } from './banner-card';
import { BannerCarousel } from './banner-carousel';

export const MixBannerSection = ({ section }: { section: BannerSectionDetail }) => {
  const carouselItems = section.items.filter(item => item.role === 'SLIDE');

  const rightTop = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_TOP');

  const rightBottom = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_BOTTOM');

  const leftTop = section.items.find(item => item.role === 'SIDE_FIXED_LEFT_TOP');

  const leftBottom = section.items.find(item => item.role === 'SIDE_FIXED_LEFT_BOTTOM');

  return (
    <div className='grid grid-cols-3 gap-4'>
      <div className='col-span-2'>
        <BannerCarousel items={carouselItems} />
      </div>

      <div className='col-span-1 flex flex-col gap-4'>
        {rightTop && <BannerCard item={rightTop} index={0} />}
        {rightBottom && <BannerCard item={rightBottom} index={1} />}
      </div>
    </div>
  );
};
