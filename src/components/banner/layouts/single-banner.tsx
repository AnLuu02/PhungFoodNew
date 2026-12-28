import { BannerLayoutProps } from '~/shared';
import { BannerItemView } from '../banner-item-view';

export function SingleBanner({ section }: BannerLayoutProps) {
  const item = section.items[0];

  if (!item) return null;

  const settings = section.settings as {
    aspectRatio: string;
    objectFit: 'cover' | 'contain';
    borderRadius: number;
    container: 'contained' | 'full';
  };

  return (
    <section className={settings.container === 'full' ? 'w-full' : 'mx-auto w-full max-w-7xl px-4'}>
      <BannerItemView
        item={item}
        aspectRatio={settings.aspectRatio}
        objectFit={settings.objectFit}
        borderRadius={settings.borderRadius}
      />
    </section>
  );
}
