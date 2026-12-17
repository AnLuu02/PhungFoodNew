import { zodResolver } from '@hookform/resolvers/zod';
import {
  ActionIcon,
  Avatar,
  Button,
  Group,
  GroupProps,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  TextInput
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { EntityType, ImageType } from '@prisma/client';
import { IconUpload } from '@tabler/icons-react';
import { useEffect } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { handleUploadFromClient } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { StatusImageAction, UploadImageFormValues, uploadImageFormValueSchema, UploadImageInput } from '~/shared';
import { api } from '~/trpc/react';
import ThumbnailUpsert from '../forms/image-form-upsert';

type Props = {
  props?: GroupProps;
  uploaded?: UploadImageFormValues;
  onSuccess?: () => void;
};

export const ImageIncludeAction = ({ props, uploaded, onSuccess }: Props) => {
  const [opened, { open, close }] = useDisclosure();
  const [loading, { open: startLoading, close: endLoading }] = useDisclosure();
  const formFields = useForm<UploadImageFormValues>({
    resolver: zodResolver(uploadImageFormValueSchema),
    mode: 'onBlur',
    defaultValues: uploaded
  });
  const utils = api.useUtils();

  const uploadImageMuation = api.Images.upload.useMutation({
    onSuccess: () => {
      close();
      NotifySuccess('Thao tác thành công.');
      onSuccess?.();
    },
    onError: error => {
      console.error(error);
    }
  });

  useEffect(() => {
    if (uploaded?.image?.url && uploaded?.image?.publicId) {
      formFields.reset(uploaded);
    }
  }, [uploaded?.image?.url, uploaded?.image?.publicId]);

  const onSubmit: SubmitHandler<UploadImageFormValues> = async formData => {
    startLoading();
    try {
      const imageFile = formData?.image?.urlFile;
      const imageUrl = formData?.image?.url;
      const imagePublicId = formData?.image?.publicId;

      const imageToSave = await handleUploadFromClient(imageFile, utils, {
        folder: `${uploaded?.entityType ?? EntityType.UNASSIGNED}/${formData?.type ?? ImageType.THUMBNAIL}`
      });

      let avatarImage: UploadImageInput | undefined = undefined;

      if (imageToSave) {
        avatarImage = {
          id: undefined,
          status: StatusImageAction.NEW,
          altText: formData?.altText,
          entityId: uploaded?.entityId,
          entityType: uploaded?.entityType ?? EntityType.UNASSIGNED,
          type: formData?.type ?? ImageType.THUMBNAIL,
          image: { ...imageToSave, type: formData?.type ?? ImageType.THUMBNAIL, altText: formData?.altText }
        };
      } else if (uploaded?.id && !imagePublicId && !imageUrl) {
        avatarImage = {
          id: uploaded?.id,
          entityType: EntityType.CATEGORY,
          entityId: uploaded?.entityId,
          image: {
            id: uploaded?.image?.id
          },
          status: StatusImageAction.DELETED
        } as any;
      } else {
        avatarImage = {
          ...uploaded,
          entityType: EntityType.CATEGORY,
          status: StatusImageAction.EXISTING
        } as any;
      }

      avatarImage ? await uploadImageMuation.mutateAsync(avatarImage) : null;
    } catch {
      NotifyError('Đã xảy ra ngoại lệ. Hãy kiểm tra lại.');
    } finally {
      endLoading();
    }
  };

  return (
    <>
      <FormProvider {...formFields}>
        <Group
          w={40}
          h={40}
          justify='center'
          align='center'
          p={0}
          m={0}
          className='group relative z-50 overflow-hidden rounded-full'
          {...(props ? props : {})}
        >
          <Avatar
            src={uploaded?.image?.url || '/images/jpg/empty-300x240.jpg'}
            alt={uploaded?.image?.altText ?? 'Anh không khả dụng hoặc không tồn tại.'}
            w={'full'}
            h={'full'}
            className='absolute z-10'
          />
          <ActionIcon
            variant='transparent'
            size={'100%'}
            onClick={open}
            className='absolute inset-0 z-20 opacity-0 group-hover:bg-[rgba(255,255,255,0)] group-hover:opacity-100'
          >
            <IconUpload size={16} />
          </ActionIcon>
        </Group>

        <Modal opened={opened} centered onClose={close} size={'lg'} withCloseButton={false}>
          <form onSubmit={formFields.handleSubmit(onSubmit)}>
            <SimpleGrid cols={2}>
              <ThumbnailUpsert nameField='image' size='100%' />
              <Stack gap='xs'>
                <Controller
                  name={`altText`}
                  control={formFields.control}
                  render={({ field }) => (
                    <TextInput
                      {...field}
                      label='Mô tả ảnh'
                      value={field?.value ?? undefined}
                      onChange={value => field.onChange(value ?? undefined)}
                      error={formFields.formState.errors.altText?.message}
                    />
                  )}
                />
                <Controller
                  name={`type`}
                  control={formFields.control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      data={[
                        { label: 'Ảnh chính', value: ImageType.THUMBNAIL },
                        { label: 'Ảnh bổ sung', value: ImageType.GALLERY },
                        { label: 'Ảnh chưa xác định', value: ImageType.OTHER }
                      ]}
                      defaultValue={field?.value ?? ImageType.THUMBNAIL}
                      label='Loại ảnh'
                      value={field?.value ?? undefined}
                      onChange={value => field.onChange(value ?? undefined)}
                      error={formFields.formState.errors.type?.message}
                    />
                  )}
                />
                <Button
                  type='submit'
                  mt={10}
                  loading={loading || formFields.formState.isLoading}
                  disabled={!formFields.formState.isDirty}
                >
                  Lưu thay đổi
                </Button>
              </Stack>
            </SimpleGrid>
          </form>
        </Modal>
      </FormProvider>
    </>
  );
};
