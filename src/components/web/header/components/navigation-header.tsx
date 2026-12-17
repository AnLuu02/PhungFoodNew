'use client';
import { Box, Button, Flex, Menu, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconCaretDown } from '@tabler/icons-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import MegaMenu from '~/components/web/header/components/mega-menu';
import { navigationClientItem } from '~/lib/config/ui';
import { CategoryDetail } from '~/shared';
import { api } from '~/trpc/react';

function NavigationHeader() {
  const { data: categories } = api.Category.list.useQuery({ isAll: true, sort: [], view: 'detail' });
  const [imgMounted, setImgMounted] = useState(false);
  const pathname = usePathname();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const utils = api.useUtils();
  const handlePrefetchMegaMenu = useCallback(() => {
    const data = (categories?.items ?? []) as CategoryDetail[];
    if (data?.length) {
      data.forEach(c => {
        void utils.Product.list.prefetch({
          page: 1,
          limit: 6,
          'danh-muc': c?.tag,
          loai: 'san-pham-ban-chay',
          view: 'safe',
          sort: []
        });
      });
    }
  }, [categories]);

  return (
    <Flex gap={'md'} align={'center'} style={{ transition: 'all 0.3s' }}>
      {navigationClientItem.map((item, index) =>
        item.href === '/thuc-don' ? (
          <Menu
            key={item.href}
            trigger={'hover'}
            withOverlay
            onOpen={() => {
              setImgMounted(true);
              handlePrefetchMegaMenu();
              document.body.style.overflow = 'hidden';
            }}
            onClose={() => {
              document.body.style.overflow = '';
            }}
            overlayProps={{
              zIndex: 99
            }}
            disabled={!isDesktop}
            width={1000}
            withArrow
            arrowSize={10}
            offset={10}
            transitionProps={{ transition: 'fade-up', duration: 500 }}
          >
            <Menu.Target>
              <Link key={item.href} href={item.href} style={{ transition: 'all 0.3s' }} className='h-[max-content]'>
                <Button
                  size='sm'
                  radius={'xl'}
                  variant='subtle'
                  px={'md'}
                  className={`transition duration-200 ease-in-out hover:bg-mainColor hover:text-white ${
                    pathname === item.href
                      ? 'bg-mainColor text-white'
                      : 'bg-[#f1faf6] text-mainColor dark:bg-dark-card dark:hover:bg-mainColor'
                  } `}
                  rightSection={item.href === '/thuc-don' && <IconCaretDown size={18} />}
                >
                  <Text fw={700} size='sm'>
                    {item.label}
                  </Text>
                </Button>
              </Link>
            </Menu.Target>
            <Menu.Dropdown className='dark:bg-dark-background'>{imgMounted ? <MegaMenu /> : <Box></Box>}</Menu.Dropdown>
          </Menu>
        ) : (
          <Link
            key={item.href}
            href={item.href}
            className={`hidden ${item.order <= 3 ? 'sm' : 'md'}:block h-[max-content]`}
          >
            <Button
              size='sm'
              radius={'xl'}
              variant='subtle'
              px={'md'}
              className={`text-mainColor duration-200 ease-in-out hover:bg-mainColor hover:text-white ${
                pathname === item.href
                  ? 'bg-mainColor text-white'
                  : 'bg-[#f1faf6] text-mainColor dark:bg-dark-card dark:hover:bg-mainColor'
              } ${item.href === '/goi-mon-nhanh' ? 'animate-wiggle bg-red-600 text-white dark:bg-red-600' : ''} `}
            >
              <Text fw={700} size='sm'>
                {item.label}
              </Text>
            </Button>
          </Link>
        )
      )}
      <Box w={50} className='hidden sm:block md:hidden' />
    </Flex>
  );
}

export default NavigationHeader;
