'use client';

import {
  Box,
  Button,
  Grid,
  GridCol,
  Group,
  Image,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  Title
} from '@mantine/core';

import { EntityType, ImageType } from '@prisma/client';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { ConnectedStateWithEntity, UploadImageFormValues } from '~/shared';
import { api } from '~/trpc/react';

interface UploadModalProps {
  connectedState: ConnectedStateWithEntity;
  onClose: () => void;
}
const imageTypes: { label: string; value: ImageType }[] = [
  {
    label: 'Ảnh chính',
    value: 'THUMBNAIL'
  },
  {
    label: 'Ảnh mô tả',
    value: 'GALLERY'
  },
  {
    label: 'Ảnh chưa xác định',
    value: 'OTHER'
  }
];
export function ImageConnectedInfoModal({ connectedState, onClose }: UploadModalProps) {
  const formFields = useForm<UploadImageFormValues>({
    defaultValues: {
      id: undefined,
      altText: '',
      entityType: undefined,
      type: undefined
    }
  });

  const { control, handleSubmit, formState } = formFields;

  const utils = api.useUtils();
  const connectImageFromLibraryMutation = api.Images.connectedEntity.useMutation({
    onSuccess: () => {
      connectedState?.onRefetch?.();
      utils.Images.invalidate();
      onClose();
      NotifySuccess('Cập nhật hình ảnh thành công.');
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  const onSubmit: SubmitHandler<UploadImageFormValues> = async formData => {
    if (connectedState.entityId && connectedState.imageId) {
      await connectImageFromLibraryMutation.mutateAsync({
        entityId: connectedState.entityId,
        entityType: connectedState.entityType || EntityType.UNASSIGNED,
        images: [
          {
            id: connectedState.imageId,
            type: formData.type || ImageType.OTHER,
            mode: connectedState.mode,
            altText: formData?.altText || 'Ảnh của danh mục',
            imageForEntityId: connectedState.imageForEntityId
          }
        ]
      });
      return;
    }
  };

  return (
    <Modal
      opened={connectedState.opened}
      onClose={onClose}
      title={'Cài đặt thông tin'}
      classNames={{
        title: 'font-quicksand text-2xl font-bold'
      }}
      size={'lg'}
      zIndex={1000}
    >
      <FormProvider {...formFields}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {connectedState.mode === 'connect' ? (
            <>
              <SimpleGrid cols={2}>
                <Box className='relative overflow-hidden rounded-xl border-2 border-blue-100'>
                  <Image src={connectedState?.url} alt='Preview' className='h-full w-full object-contain' />
                </Box>
                <Grid>
                  <GridCol span={12}>
                    <Controller
                      name='altText'
                      control={control}
                      render={({ field }) => (
                        <Textarea
                          label='Alt Text'
                          placeholder='Nhập mô tả ảnh...'
                          {...field}
                          value={field.value ?? undefined}
                        />
                      )}
                    />
                  </GridCol>
                  <GridCol span={12}>
                    <Controller
                      name='type'
                      control={control}
                      defaultValue={connectedState.imageType}
                      render={({ field }) => (
                        <Select
                          label='Loại ảnh'
                          data={imageTypes.map(({ value, label }) => ({ value, label }))}
                          {...field}
                        />
                      )}
                    />
                  </GridCol>
                </Grid>
              </SimpleGrid>
            </>
          ) : (
            <Stack>
              <Title order={3} className='font-quicksand'>
                Xác nhận ngắt kết nối
              </Title>
              <Text size='sm' c={'dimmed'}>
                Xác nhận ngắt kết nối
              </Text>
            </Stack>
          )}
          <Group mt='lg' grow>
            <Button variant='danger' onClick={onClose}>
              Hủy bỏ
            </Button>
            <Button type='submit' loading={formState.isSubmitting}>
              {connectedState.mode === 'connect' ? 'Kết nối' : 'Ngắt kết nối'}
            </Button>
          </Group>
        </form>
      </FormProvider>
    </Modal>
  );
}
