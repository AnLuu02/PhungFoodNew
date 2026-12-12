import '@mantine/carousel/styles.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '~/styles/globals.css';

import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { type Metadata, type Viewport } from 'next';
import { Quicksand } from 'next/font/google';
import NextTopLoader from 'nextjs-toploader';
import { TRPCReactProvider } from '~/trpc/react';

import { mainTheme } from '~/app/theme';
import ScrollToTop from '~/components/common/scroll-to-top';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import { hexToRgb } from '~/lib/utils/hex-to-rgb';
import { GlobalModalProvider } from '~/providers/global-modal-provider';
import { THEME_KEY } from '~/shared/constants/redis-keys';
import { api } from '~/trpc/server';

const quickSandFont = Quicksand({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-quicksand'
});

const SITE_URL = 'https://phung-food-new.vercel.app';

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Phụng Food Restaurant | Đặc Sản Miền Tây Tại Cà Mau',
    template: '%s | Phụng Food Restaurant'
  },
  description:
    'Phụng Food Restaurant chuyên các món ăn đặc sản miền Tây chuẩn vị – Không gian ấm cúng, giao hàng tận nơi nhanh chóng tại Cà Mau.',
  alternates: {
    canonical: './'
  },
  openGraph: {
    title: 'Phụng Food Restaurant | Đặc Sản Miền Tây Tại Cà Mau',
    description: 'Đặc sản miền Tây – Nhà hàng tại Cà Mau, đặt món online giao hàng nhanh.',
    url: SITE_URL,
    siteName: 'Phụng Food Restaurant',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: '/logo/logo_phungfood_1.png',
        width: 1200,
        height: 630,
        alt: 'Phụng Food Restaurant - Đặc sản miền Tây'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Phụng Food Restaurant | Đặc Sản Miền Tây',
    description: 'Đặc sản miền Tây – Nhà hàng tại Cà Mau, giao hàng nhanh.',
    images: ['/logo/logo_phungfood_1.png']
  },
  icons: {
    icon: [
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon/android-icon-192x192.png', sizes: '192x192', type: 'image/png' }
    ],
    apple: [
      { url: '/favicon/apple-icon-57x57.png', sizes: '57x57' },
      { url: '/favicon/apple-icon-60x60.png', sizes: '60x60' },
      { url: '/favicon/apple-icon-72x72.png', sizes: '72x72' },
      { url: '/favicon/apple-icon-76x76.png', sizes: '76x76' },
      { url: '/favicon/apple-icon-114x114.png', sizes: '114x114' },
      { url: '/favicon/apple-icon-120x120.png', sizes: '120x120' },
      { url: '/favicon/apple-icon-144x144.png', sizes: '144x144' },
      { url: '/favicon/apple-icon-152x152.png', sizes: '152x152' },
      { url: '/favicon/apple-icon-180x180.png', sizes: '180x180' }
    ]
  },
  manifest: '/favicon/manifest.json',
  other: {
    'msapplication-TileColor': '#ffffff',
    'msapplication-TileImage': '/favicon/ms-icon-144x144.png'
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

const restaurantJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Phụng Food Restaurant',
  image: `${SITE_URL}/logo/logo_phungfood_1.png`,
  '@id': SITE_URL,
  url: SITE_URL,
  telephone: '+84-918064618',
  servesCuisine: ['Ẩm thực Việt Nam', 'Đặc sản miền Tây'],
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Địa chỉ cụ thể của quán',
    addressLocality: 'Cà Mau',
    addressRegion: 'Cà Mau',
    addressCountry: 'VN'
  }
};

const getInitTheme = async () => {
  return await withRedisCache(THEME_KEY.default, () => api.Theme.getTheme({ view: 'safe' }), 60 * 60 * 24);
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = await getInitTheme();
  const defaultScheme =
    theme?.themeMode === 'dark' || theme?.themeMode === 'light' || theme?.themeMode === 'auto'
      ? theme.themeMode
      : 'light';
  const mainColor = theme?.primaryColor || '#00BFA6';
  const subColor = theme?.secondaryColor || '#f8c144';

  return (
    <html
      lang='vi'
      suppressHydrationWarning
      style={{
        ['--color-mainColor' as string]: hexToRgb(mainColor),
        ['--color-subColor' as string]: hexToRgb(subColor)
      }}
    >
      <head>
        <ColorSchemeScript defaultColorScheme={defaultScheme} />
      </head>
      <body className={quickSandFont.className}>
        <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }} />
        <TRPCReactProvider>
          <MantineProvider defaultColorScheme={defaultScheme} theme={mainTheme}>
            <Notifications />
            <NextTopLoader color={mainColor} showSpinner={false} />
            <ModalsProvider>
              {children}
              <GlobalModalProvider />
            </ModalsProvider>
            <ScrollToTop />
          </MantineProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
