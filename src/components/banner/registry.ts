import type { ComponentType } from 'react';

import { BannerLayoutProps, BannerSectionViewModel } from '~/shared';
import { CarouselBanner } from './layouts/carousel-banner';
import { GridBanner } from './layouts/grid-banner';
import { HeroSplitBanner } from './layouts/hero-split-banner';
import { MixBanner } from './layouts/mix-banner';
import { SingleBanner } from './layouts/single-banner';

export const bannerRenderer: Record<BannerSectionViewModel['type'], ComponentType<BannerLayoutProps>> = {
  SINGLE_BANNER: SingleBanner,
  CAROUSEL: CarouselBanner,
  GRID: GridBanner,
  MIX: MixBanner,
  HERO_SPLIT: HeroSplitBanner
};
