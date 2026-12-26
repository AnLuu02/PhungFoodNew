'use client';

import { Button, Grid, GridCol, Group, Modal, Select, Textarea } from '@mantine/core';

import { useState } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { ImageType } from '~/shared';

import ThumbnailUpsert from '~/components/forms/image-form-upsert';
import { handleUploadFromClient } from '~/lib/config/cloudinary/client';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { ImageFormValues, StatusImageAction } from '~/shared/schema/image.schema';
import { api } from '~/trpc/react';

interface UploadModalProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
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

export function UploadModal({ opened, onClose, onSuccess }: UploadModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const formFields = useForm<ImageFormValues>({
    defaultValues: {
      url: undefined,
      urlFile: undefined,
      altText: '',
      type: 'OTHER'
    }
  });

  const { reset, watch, handleSubmit, control } = formFields;

  const file = watch('urlFile');

  const mutationUpload = api.Images.upsert.useMutation({
    onSuccess: () => {
      onSuccess?.();
      reset();
      onClose();
    },
    onError: e => NotifyError(e.message)
  });

  const utils = api.useUtils();

  const onSubmit: SubmitHandler<ImageFormValues> = async formData => {
    if (!formData.urlFile) return;

    setIsUploading(true);
    try {
      const imageToSave = await handleUploadFromClient(formData.urlFile, utils, {
        folder: formData.type
      });

      if (imageToSave) {
        await mutationUpload.mutateAsync({
          ...imageToSave,
          altText: formData?.altText || 'Ảnh chưa có mô tả.',
          url: imageToSave?.url || '',
          type: formData.type,
          status: StatusImageAction.NEW
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title='Tải ảnh lên'
      classNames={{
        title: 'font-quicksand text-2xl font-bold'
      }}
      size='lg'
    >
      <FormProvider {...formFields}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid>
            <GridCol span={7}>
              <Controller
                name='altText'
                control={control}
                render={({ field }) => (
                  <Textarea
                    label='Alt Text'
                    placeholder='Nhập mô tả ảnh...'
                    mt='md'
                    disabled={isUploading}
                    {...field}
                    value={field?.value ?? undefined}
                  />
                )}
              />

              <Controller
                name='type'
                control={control}
                render={({ field }) => (
                  <Select
                    label='Loại ảnh'
                    mt='md'
                    data={imageTypes.map(({ value, label }) => ({ value, label }))}
                    disabled={isUploading}
                    {...field}
                  />
                )}
              />
            </GridCol>
            <GridCol span={5}>
              <ThumbnailUpsert nameField='' size={'100%'} />
            </GridCol>
          </Grid>

          <Group mt='lg' grow>
            <Button variant='danger' onClick={onClose} disabled={isUploading}>
              Hủy bỏ
            </Button>
            <Button type='submit' loading={isUploading} disabled={!file}>
              Tải lên
            </Button>
          </Group>
        </form>
      </FormProvider>
    </Modal>
  );
}
