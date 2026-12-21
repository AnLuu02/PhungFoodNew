'use client';

import { zodResolver } from '@hookform/resolvers/zod';

import { Button, Group, Stack, Text } from '@mantine/core';

import { IconCheck, IconMapPin } from '@tabler/icons-react';

import { FormProvider, useForm } from 'react-hook-form';

import { useEffect } from 'react';

import AddressSection from '~/components/forms/address-section';

import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';

import { ProfileAddressInput, profileAddressSchema, UserDetail } from '~/shared';

import { AddressType } from '@prisma/client';
import { api } from '~/trpc/react';

type Props = {
  user: UserDetail;
  onDirtyChange?: (dirty: boolean) => void;
};
export default function ProfileAddressForm({ user, onDirtyChange }: Props) {
  const utils = api.useUtils();

  const form = useForm<ProfileAddressInput>({
    resolver: zodResolver(profileAddressSchema),
    mode: 'onBlur'
  });

  const {
    handleSubmit,
    reset,
    getValues,
    formState: { isDirty, isSubmitting }
  } = form;

  useEffect(() => {
    if (user.address) {
      reset({
        address: {
          id: user.address.id,
          type: user.address.type ?? AddressType.USER,
          provinceId: user.address.provinceId,
          districtId: user.address.districtId,
          wardId: user.address.wardId,
          province: user.address.province,
          district: user.address.district,
          ward: user.address.ward,
          detail: user.address.detail,
          postalCode: user.address.postalCode,
          fullAddress: user.address.fullAddress
        }
      });
    }
  }, [user.address, reset]);

  const updateMutation = api.User.me.updateAddress.useMutation({
    onSuccess: async () => {
      await utils.User.invalidate();

      reset(getValues());

      NotifySuccess('Cập nhật địa chỉ thành công!');
    },
    onError: error => {
      NotifyError(error.message);
    }
  });

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const onSubmit = async (data: ProfileAddressInput) => {
    try {
      await updateMutation.mutateAsync(data);
    } catch (error) {
      NotifyError(error instanceof Error ? error.message : 'Không thể cập nhật địa chỉ.');
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap='lg'>
          <Stack gap={4}>
            <Group gap='xs'>
              <IconMapPin size={19} />
              <Text fw={600}>Địa chỉ của bạn</Text>
            </Group>

            <Text size='xs' c='dimmed'>
              Cập nhật địa chỉ để thuận tiện cho việc giao hàng và sử dụng các dịch vụ của hệ thống.
            </Text>
          </Stack>

          <AddressSection cols={2} />

          <Group justify='flex-end'>
            <Button
              type='submit'
              radius='md'
              loading={isSubmitting}
              disabled={!isDirty || isSubmitting}
              leftSection={<IconCheck size={17} />}
            >
              Lưu địa chỉ
            </Button>
          </Group>
        </Stack>
      </form>
    </FormProvider>
  );
}
