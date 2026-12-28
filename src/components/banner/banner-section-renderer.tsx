import { BannerLayoutProps } from '~/shared';
import { bannerRenderer } from './registry';

export function BannerSectionRenderer({ section }: BannerLayoutProps) {
  if (!section.isActive) return null;

  const Component = bannerRenderer[section.type];

  if (!Component) return null;

  return <Component section={section} />;
}
