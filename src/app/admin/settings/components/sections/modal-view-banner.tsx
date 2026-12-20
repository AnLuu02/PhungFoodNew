'use client';

import { Flex, Modal, Text } from '@mantine/core';
import { EntityType, ImageType } from '@prisma/client';
import { Dispatch, SetStateAction, useMemo } from 'react';
import BannerInputSection from '~/app/admin/settings/components/sections/banner/banner-input';
import { CarouselGallery } from '~/app/admin/settings/components/sections/banner/carousel-gallery';
import { BannerDetail } from '~/server/modules/restaurant/banners';
import { StateWithPayload, StatusImageAction, UploadImageInput } from '~/shared';

export default function ModalViewBanner({
  viewBanner,
  setViewBanner
}: {
  viewBanner: StateWithPayload<BannerDetail>;
  setViewBanner: Dispatch<SetStateAction<StateWithPayload<BannerDetail>>>;
}) {
  const { banners, galleries } = useMemo(() => {
    return viewBanner?.item && Array.isArray(viewBanner?.item?.imageForEntities)
      ? viewBanner?.item?.imageForEntities?.reduce(
          (
            acc: {
              banners: UploadImageInput[];
              galleries: UploadImageInput[];
            },
            item: BannerDetail['imageForEntities'][number]
          ) => {
            const image: UploadImageInput = {
              ...item,
              entityId: '',
              entityType: EntityType.BANNER,
              status: StatusImageAction.EXISTING,
              image: { ...item.image, publicId: item.image?.publicId ?? '' }
            };
            if (item?.type === ImageType.THUMBNAIL) acc.banners?.push(image);
            else if (item?.type === ImageType.GALLERY) acc.galleries?.push(image);
            return acc;
          },
          { banners: [], galleries: [] }
        )
      : { banners: [], galleries: [] };
  }, [viewBanner?.item]);
  return (
    <>
      <Modal
        size={'70%'}
        opened={viewBanner.isOpened}
        onClose={() => setViewBanner({ isOpened: false, item: null })}
        title={<Text fw={700}>Quản lý banner</Text>}
        centered
      >
        {viewBanner?.item?.id ? (
          <Flex gap='md' direction={{ base: 'column', lg: 'row' }}>
            <CarouselGallery mode='view' galleries={galleries} />
            <BannerInputSection mode='view' banners={banners} />
          </Flex>
        ) : null}
      </Modal>
    </>
  );
}
