'use client';

import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Button, Group, Paper, Select, SimpleGrid, Stack, Text, TextInput, Tooltip } from '@mantine/core';

import { IconCalendar, IconCamera, IconCheck, IconMail, IconPhone, IconUser } from '@tabler/icons-react';

import { EntityType, Gender, ImageType } from '@prisma/client';

import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { useEffect } from 'react';

import ThumbnailUpsert from '~/components/forms/image-form-upsert';

import { handleUploadFromClient } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';

import { ProfileBasicInput, profileBasicSchema } from '~/shared/schema/user.schema';

import { StatusImageAction, UserDetail } from '~/shared';

import { DateInput } from '@mantine/dates';
import { api } from '~/trpc/react';

type Props = {
  user: UserDetail;
  onDirtyChange?: (dirty: boolean) => void;
};

export default function ProfileBasicForm({ user, onDirtyChange }: Props) {
  const utils = api.useUtils();

  const form = useForm<ProfileBasicInput>({
    resolver: zodResolver(profileBasicSchema),
    mode: 'onBlur',
    defaultValues: {
      name: user.name || '',
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : new Date('2000-01-01'),
      gender: user.gender || Gender.OTHER,
      avatarImage: user.avatarImage
        ? ({
            ...user.avatarImage,
            url: user.avatarImage.url || '',
            publicId: user.avatarImage.publicId || '',
            altText: user.avatarImage.altText || `Ảnh đại diện của ${user.name}`,
            type: user.avatarImage.type || ImageType.THUMBNAIL
          } as any)
        : undefined
    }
  });

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isDirty, isSubmitting }
  } = form;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    reset({
      name: user.name || '',
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : new Date('2000-01-01'),
      gender: user.gender || Gender.OTHER,
      avatarImage: user.avatarImage
        ? ({
            ...user.avatarImage,
            url: user.avatarImage.url || '',
            publicId: user.avatarImage.publicId || '',
            altText: user.avatarImage.altText || `Ảnh đại diện của ${user.name}`,
            type: user.avatarImage.type || ImageType.THUMBNAIL
          } as any)
        : undefined
    });
  }, [user, reset]);

  const updateMutation = api.User.me.updateBasicInfo.useMutation({
    onSuccess: async () => {
      await utils.User.invalidate();

      reset(getValues());

      NotifySuccess('Cập nhật thông tin cá nhân thành công!');
    },
    onError: error => {
      NotifyError(error.message);
    }
  });

  const onSubmit: SubmitHandler<ProfileBasicInput> = async data => {
    try {
      const imageFile = getValues('avatarImage.urlFile');

      const imagePublicId = getValues('avatarImage.publicId');

      const imageToSave = await handleUploadFromClient(imageFile, utils, {
        folder: `${EntityType.USER}/${ImageType.THUMBNAIL}`
      });

      let avatarImage: any = undefined;

      if (imageToSave) {
        avatarImage = {
          ...imageToSave,
          status: StatusImageAction.NEW,
          id: undefined,
          altText: data.avatarImage?.altText || `Ảnh đại diện của ${data.name}`,
          type: ImageType.THUMBNAIL
        };
      } else if (user.avatarImage?.id && !imagePublicId && !data.avatarImage?.url) {
        avatarImage = {
          id: user.avatarImage.id,
          status: StatusImageAction.DELETED
        };
      }

      await updateMutation.mutateAsync({
        name: data.name,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        avatarImage
      });
    } catch (error) {
      NotifyError(error instanceof Error ? error.message : 'Không thể cập nhật thông tin.');
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap={'lg'}>
          <Paper withBorder radius='lg' p='md'>
            <Group align='center' gap='md'>
              <Box className='w-24 shrink-0'>
                <ThumbnailUpsert nameField='avatarImage' size='100%' />
              </Box>

              <Stack gap={4}>
                <Text fw={600}>Ảnh đại diện</Text>
                <Text size='xs' c='dimmed'>
                  Chọn ảnh rõ nét để làm ảnh đại diện.
                </Text>
                <Group gap={5}>
                  <IconCamera size={15} />
                  <Text size='xs' c='dimmed'>
                    Hỗ trợ upload qua thư viện ảnh
                  </Text>
                </Group>
              </Stack>
            </Group>
          </Paper>
          <SimpleGrid cols={2} spacing='xs'>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <TextInput
                  {...field}
                  label='Họ và tên'
                  placeholder='Nhập họ và tên'
                  leftSection={<IconUser size={17} />}
                  required
                  radius='md'
                  error={errors.name?.message}
                />
              )}
            />

            <Tooltip label={'Không thể thay đổi tại đây'}>
              <TextInput
                label='Email'
                value={user.email || ''}
                readOnly
                disabled={true}
                leftSection={<IconMail size={17} />}
                radius='md'
              />
            </Tooltip>

            <Controller
              name='phone'
              control={control}
              render={({ field }) => (
                <TextInput
                  {...field}
                  label='Số điện thoại'
                  placeholder='Nhập số điện thoại'
                  leftSection={<IconPhone size={17} />}
                  radius='md'
                  error={errors.phone?.message}
                />
              )}
            />

            <Controller
              name='dateOfBirth'
              control={control}
              render={({ field }) => (
                <DateInput
                  label='Ngày sinh'
                  placeholder='Chọn ngày sinh'
                  valueFormat='DD/MM/YYYY'
                  leftSection={<IconCalendar size={17} />}
                  radius='md'
                  value={field.value ? new Date(field.value) : null}
                  onChange={value => field.onChange(value || undefined)}
                  maxDate={new Date()}
                  error={errors.dateOfBirth?.message}
                />
              )}
            />

            <Controller
              name='gender'
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label='Giới tính'
                  placeholder='Chọn giới tính'
                  radius='md'
                  data={[
                    { value: Gender.MALE, label: 'Nam' },
                    { value: Gender.FEMALE, label: 'Nữ' },
                    { value: Gender.OTHER, label: 'Khác' }
                  ]}
                  error={errors.gender?.message}
                />
              )}
            />
          </SimpleGrid>
          <Group justify='flex-end'>
            <Button
              type='submit'
              radius='md'
              loading={isSubmitting}
              disabled={!isDirty || isSubmitting}
              leftSection={<IconCheck size={17} />}
            >
              Lưu thông tin cá nhân
            </Button>
          </Group>
        </Stack>
      </form>
    </FormProvider>
  );
}
