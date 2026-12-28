import type { CSSProperties } from 'react';

import { BannerLayoutProps, GridSettings } from '~/shared';
import { BannerItemView } from '../banner-item-view';

type GridStyle = CSSProperties & {
  '--mobile-cols': number;
  '--tablet-cols': number;
  '--desktop-cols': number;
};

export function GridBanner({ section }: BannerLayoutProps) {
  const settings = section.settings as GridSettings;

  const gridStyle: GridStyle = {
    '--mobile-cols': settings.columns.mobile,
    '--tablet-cols': settings.columns.tablet,
    '--desktop-cols': settings.columns.desktop,
    gap: settings.gap
  };

  return (
    <section className='mx-auto w-full max-w-7xl px-4'>
      <div
        className='grid grid-cols-[repeat(var(--mobile-cols),minmax(0,1fr))] sm:grid-cols-[repeat(var(--tablet-cols),minmax(0,1fr))] lg:grid-cols-[repeat(var(--desktop-cols),minmax(0,1fr))]'
        style={gridStyle}
      >
        {section.items.map(item => (
          <BannerItemView
            key={item.id}
            item={item}
            aspectRatio={settings.aspectRatio}
            objectFit={settings.objectFit}
            borderRadius={settings.borderRadius}
          />
        ))}
      </div>
    </section>
  );
}
