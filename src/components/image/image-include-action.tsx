import { zodResolver } from '@hookform/resolvers/zod';
import {
  ActionIcon,
  Box,
  Button,
  Image,
  Modal,
  Paper,
  PaperProps,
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

type ImageIncludeActionProps = PaperProps & {
  init: UploadImageFormValues;
  onSuccess?: () => void;
};

export const ImageIncludeAction = ({ init, onSuccess, ...rest }: ImageIncludeActionProps) => {
  const [opened, { open, close }] = useDisclosure();
  const [loading, { open: startLoading, close: endLoading }] = useDisclosure();
  const formFields = useForm<UploadImageFormValues>({
    resolver: zodResolver(uploadImageFormValueSchema),
    mode: 'onBlur',
    defaultValues: init
  });
  const utils = api.useUtils();

  const uploadImageMuation = api.Images.uploadThumbnail.useMutation({
    onSuccess: () => {
      close();
      NotifySuccess('Thao tác thành công.');
      onSuccess?.();
    },
    onError: error => {
      NotifyError(error.message);
    }
  });

  useEffect(() => {
    if (init?.image?.url && init?.image?.publicId) {
      formFields.reset(init);
    } else {
      formFields.reset({ ...init, altText: '' });
    }
  }, [init?.image?.url, init?.image?.publicId]);

  const onSubmit: SubmitHandler<UploadImageFormValues> = async formData => {
    startLoading();
    try {
      const imageFile = formData?.image?.urlFile;
      const imageUrl = formData?.image?.url;
      const imagePublicId = formData?.image?.publicId;

      const imageToSave = await handleUploadFromClient(imageFile, utils, {
        folder: `${init?.entityType ?? EntityType.UNASSIGNED}/${formData?.type ?? ImageType.THUMBNAIL}`
      });

      let avatarImage: UploadImageInput = {
        ...formData,
        type: formData?.type ?? ImageType.THUMBNAIL,
        entityType: formData?.entityType ?? EntityType.UNASSIGNED,
        status: StatusImageAction.EXISTING,
        altText: formData?.altText ?? '',
        image: {
          url: formData.image?.url ?? '',
          publicId: formData.image?.publicId ?? ''
        }
      };

      if (imageToSave) {
        avatarImage.status = StatusImageAction.NEW;
        avatarImage.image = { ...imageToSave };
      } else if (init?.id && !imagePublicId && !imageUrl) {
        avatarImage.status = StatusImageAction.DELETED;
      } else {
        avatarImage.status = StatusImageAction.EXISTING;
      }

      await uploadImageMuation.mutateAsync(avatarImage);
    } catch {
      NotifyError('Đã xảy ra ngoại lệ. Hãy kiểm tra lại.');
    } finally {
      endLoading();
    }
  };

  return (
    <>
      <FormProvider {...formFields}>
        <Box w={'fit'} h={'fit'} className='group'>
          <Paper p={0} m={0} className='relative z-50 overflow-hidden' w={40} h={40} radius='xl' {...rest}>
            <Image
              src={init?.image?.url || '/images/jpg/empty-300x240.jpg'}
              alt={init?.altText ?? 'Anh không khả dụng hoặc không tồn tại.'}
              w={'100%'}
              h={'100%'}
              className='absolute inset-0 z-10'
            />
            <ActionIcon
              variant='transparent'
              size='100%'
              onClick={open}
              className='absolute inset-0 z-20 text-white opacity-0 transition-all duration-200 group-hover:bg-black/45 group-hover:opacity-100'
              {...(rest?.radius ? { radius: rest?.radius } : {})}
            >
              <IconUpload size={20} stroke={2} className='text-white' />
            </ActionIcon>
          </Paper>
        </Box>

        <Modal
          opened={opened}
          centered
          onClose={() => {
            formFields.reset({ ...init, altText: '' });
            close();
          }}
          size={'lg'}
          withCloseButton={false}
        >
          <form
            onSubmit={formFields.handleSubmit(onSubmit, err => {
              console.log(err);
            })}
          >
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
                      placeholder='Mô tả ảnh...'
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
                      readOnly
                      disabled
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
