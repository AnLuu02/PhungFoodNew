import { BannerLayoutProps, CarouselSettings } from '~/shared';
import { CarouselTrack } from '../carousel-track';

export function CarouselBanner({ section }: BannerLayoutProps) {
  const settings = section.settings as CarouselSettings;

  return (
    <section className='mx-auto w-full max-w-7xl px-4'>
      <CarouselTrack
        items={section.items}
        aspectRatio={settings.aspectRatio}
        borderRadius={settings.borderRadius}
        autoplay={settings.autoplay}
        autoplayDelay={settings.autoplayDelay}
        showArrows={settings.showArrows}
        showDots={settings.showDots}
        loop={settings.loop}
      />
    </section>
  );
}
