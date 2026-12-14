'use client';

import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, Button, Group, PasswordInput, Stack, Text } from '@mantine/core';

import { IconAlertCircle, IconCheck, IconLock } from '@tabler/icons-react';

import { Controller, FormProvider, useForm } from 'react-hook-form';

import { useEffect, useState } from 'react';

import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';

import { ProfilePasswordInput, profilePasswordSchema } from '~/shared/schema/user.schema';

import { api } from '~/trpc/react';

type Props = {
  onDirtyChange?: (dirty: boolean) => void;
};

export default function ProfileSecurityForm({ onDirtyChange }: Props) {
  const [errorMessage, setErrorMessage] = useState('');

  const form = useForm<ProfilePasswordInput>({
    resolver: zodResolver(profilePasswordSchema),
    mode: 'onBlur',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting }
  } = form;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const mutation = api.User.me.changePassword.useMutation({
    onSuccess: () => {
      reset();

      setErrorMessage('');

      NotifySuccess('Đổi mật khẩu thành công!');
    },

    onError: error => {
      setErrorMessage(error.message);
      NotifyError(error.message);
    }
  });

  const onSubmit = async (data: ProfilePasswordInput) => {
    try {
      setErrorMessage('');

      await mutation.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        token: ''
      });
    } catch (error) {
      // Mutation đã xử lý thông báo lỗi.
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap='lg'>
          <Stack gap={4}>
            <Group gap='xs'>
              <IconLock size={19} />
              <Text fw={600}>Đổi mật khẩu</Text>
            </Group>

            <Text size='xs' c='dimmed'>
              Để bảo vệ tài khoản, hãy sử dụng mật khẩu mạnh và không chia sẻ với người khác.
            </Text>
          </Stack>

          {errorMessage && (
            <Alert color='red' variant='light' icon={<IconAlertCircle size={18} />} radius='md'>
              {errorMessage}
            </Alert>
          )}

          <Controller
            name='currentPassword'
            control={control}
            render={({ field }) => (
              <PasswordInput
                {...field}
                label='Mật khẩu hiện tại'
                placeholder='Nhập mật khẩu hiện tại'
                autoComplete='current-password'
                radius='md'
                required
                error={errors.currentPassword?.message}
              />
            )}
          />

          <Controller
            name='newPassword'
            control={control}
            render={({ field }) => (
              <PasswordInput
                {...field}
                label='Mật khẩu mới'
                placeholder='Ít nhất 8 ký tự'
                autoComplete='new-password'
                radius='md'
                required
                error={errors.newPassword?.message}
              />
            )}
          />

          <Controller
            name='confirmPassword'
            control={control}
            render={({ field }) => (
              <PasswordInput
                {...field}
                label='Xác nhận mật khẩu mới'
                placeholder='Nhập lại mật khẩu mới'
                autoComplete='new-password'
                radius='md'
                required
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Alert color='blue' variant='light' radius='md' icon={<IconLock size={18} />}>
            Mật khẩu mới cần có ít nhất 8 ký tự. Không sử dụng mật khẩu đã dùng trước đây.
          </Alert>

          <Group justify='flex-end'>
            <Button
              type='submit'
              radius='md'
              loading={isSubmitting}
              disabled={!isDirty || isSubmitting}
              leftSection={<IconCheck size={17} />}
            >
              Cập nhật mật khẩu
            </Button>
          </Group>
        </Stack>
      </form>
    </FormProvider>
  );
}
