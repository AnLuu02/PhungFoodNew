import { BannerLayoutProps, MixSettings } from '~/shared';
import { BannerItemView } from '../banner-item-view';
import { CarouselTrack } from '../carousel-track';

export function MixBanner({ section }: BannerLayoutProps) {
  const settings = section.settings as MixSettings;

  const slides = section.items.filter(item => item.role === 'SLIDE');
  const leftTop = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_TOP');
  const leftBottom = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_BOTTOM');
  const rightTop = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_TOP');
  const rightBottom = section.items.find(item => item.role === 'SIDE_FIXED_RIGHT_BOTTOM');

  const hasLeft = Boolean(leftTop || leftBottom);
  const hasRight = Boolean(rightTop || rightBottom);

  const slideSpanClass =
    hasLeft && hasRight ? 'lg:col-span-2' : hasLeft || hasRight ? 'lg:col-span-3' : 'lg:col-span-4';

  return (
    <div className='grid grid-cols-1 gap-3 lg:grid-cols-4'>
      {hasLeft && (
        <div className='order-2 grid grid-cols-2 gap-3 lg:order-none lg:grid-cols-1'>
          {leftTop && <BannerItemView item={leftTop} {...settings.side} />}
          {leftBottom && <BannerItemView item={leftBottom} {...settings.side} />}
        </div>
      )}

      <div className={`order-1 min-w-0 lg:order-none ${slideSpanClass}`}>
        <CarouselTrack items={slides} {...settings.slide} aspectRatio='16/9' borderRadius={settings.borderRadius} />
      </div>

      {hasRight && (
        <div className='order-3 grid grid-cols-2 gap-3 lg:order-none lg:grid-cols-1'>
          {rightTop && <BannerItemView item={rightTop} {...settings.side} aspectRatio='16/9' />}
          {rightBottom && <BannerItemView item={rightBottom} {...settings.side} aspectRatio='16/9' />}
        </div>
      )}
    </div>
  );
}
