'use client';

import { ActionIcon, Badge, Box, Button, Card, Group, Image, SimpleGrid, Stack } from '@mantine/core';
import { IconEye, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { bannerdefaultValues } from '~/app/admin/settings/components/sections/banner/banner-restaurant';
import ModalViewBanner from '~/app/admin/settings/components/sections/modal-view-banner';
import { CardSkeleton } from '~/components/web/cards/card-skeleton';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { formatDateViVN } from '~/lib/utils/format';
import { BannerDetail } from '~/server/modules/restaurant/banners';
import { StateWithPayload } from '~/shared';
import { api } from '~/trpc/react';

export default function ListBannerTemplate({
  onSetDefaultBanner,
  onDeletedBanner
}: {
  onSetDefaultBanner: (banner: BannerDetail) => void;
  onDeletedBanner: () => void;
}) {
  const [viewBanner, setViewBanner] = useState<StateWithPayload<BannerDetail>>({
    isOpened: false,
    item: null
  });
  const [activeBanner, setActiveBanner] = useState<BannerDetail | null>(null);
  const formFields = useFormContext();
  const [loading, setLoading] = useState<{ type: 'set-default' | 'delete'; value: boolean } | null>(null);
  const { data, isLoading } = api.Banner.list.useQuery({ isAll: true, view: 'detail' });
  const utils = api.useUtils();

  const dataClient = (data?.items ?? []) as BannerDetail[];

  useEffect(() => {
    if (Array.isArray(dataClient) && dataClient.length > 0) {
      const bannerActive = dataClient.find(banner => banner.isActive) || null;
      setActiveBanner(bannerActive);
    }
  }, [dataClient]);

  useEffect(() => {
    if (activeBanner) {
      onSetDefaultBanner(activeBanner);
    }
  }, [activeBanner]);

  const setDefaultBannerMutation = api.Banner.setDefaultBanner.useMutation({
    onSuccess: () => {
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      utils.Banner.list.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  const deleteBannerMutation = api.Banner.deleteBanner.useMutation({
    onSuccess: () => {
      formFields.reset(bannerdefaultValues);
      utils.Restaurant.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  async function handleSetDefault(id: string) {
    setLoading({ type: 'set-default', value: true });
    await setDefaultBannerMutation.mutateAsync({ id });
    setLoading({ type: 'set-default', value: false });
  }
  async function handleDeleteBanner(id: string) {
    setLoading({ type: 'delete', value: true });
    await deleteBannerMutation.mutateAsync(id);
    setLoading({ type: 'delete', value: false });
  }
  if (isLoading)
    return (
      <>
        <SimpleGrid cols={3} className='mb-4 gap-4'>
          {Array.from({ length: 3 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </SimpleGrid>
      </>
    );
  return (
    <>
      <ModalViewBanner viewBanner={viewBanner} setViewBanner={setViewBanner} />
      <Box>
        {dataClient?.length > 0 && (
          <Box className='mb-4 grid grid-cols-3 gap-4'>
            {dataClient.map((banner, index: number) => (
              <Card
                key={banner.id + index}
                pos='relative'
                h={320}
                p={0}
                withBorder
                className='overflow-hidden border border-gray-200 shadow-sm dark:border-dark-dimmed'
              >
                <Box h={220} pos={'relative'}>
                  <Image
                    src={banner.imageForEntities?.[0]?.image?.url}
                    alt='Banner'
                    w={'100%'}
                    h={'100%'}
                    className='rounded-t-md object-fill'
                  />
                </Box>
                <Box pos='absolute' top={12} right={12}>
                  {banner.isActive ? (
                    <Badge size='md' color='red' variant='filled'>
                      Mặc định
                    </Badge>
                  ) : (
                    <Button
                      size='xs'
                      loading={loading?.type === 'set-default' && loading.value}
                      onClick={() => handleSetDefault(banner.id)}
                    >
                      Đặt mặc định
                    </Button>
                  )}
                </Box>

                <Stack gap={'xs'} p={'sm'}>
                  <Badge
                    variant='light'
                    color='gray'
                    size='sm'
                    styles={{
                      root: {
                        border: '1px solid '
                      }
                    }}
                    classNames={{
                      root: `!border-[#e5e5e5] !font-bold text-black hover:bg-mainColor/10 hover:text-black data-[active=true]:!border-mainColor data-[active=true]:!bg-mainColor data-[active=true]:!text-white dark:!border-dark-dimmed dark:text-dark-text`
                    }}
                  >
                    {formatDateViVN(banner.createdAt)}
                  </Badge>

                  <Group justify='space-between' gap='xs'>
                    <Button
                      leftSection={<IconEye size={16} />}
                      onClick={() => setViewBanner({ isOpened: true, item: banner })}
                      flex={1}
                    >
                      Xem
                    </Button>

                    <ActionIcon
                      variant='light'
                      color='red'
                      loading={loading?.type === 'delete' && loading.value}
                      onClick={() => {
                        handleDeleteBanner(banner.id);
                        onDeletedBanner();
                      }}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Stack>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </>
  );
}
