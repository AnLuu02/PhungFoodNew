'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Grid, GridCol, NumberInput, Select, Stack, Switch, Text, TextInput } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { useDebouncedValue } from '@mantine/hooks';
import { EntityType, Gender, ImageType, UserLevel } from '@prisma/client';
import { IconCalendar, IconInfoCircle, IconMail, IconPhone } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import AddressSection from '~/components/forms/address-section';
import ThumbnailUpsert from '~/components/forms/image-form-upsert';
import { ModalUpsertSkeleton } from '~/components/forms/modal-upsert-skeleton';
import { handleUploadFromClient } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { RoleOption } from '~/server/modules/role';
import { StatusImageAction, TRPCErrorCode, UserDetail } from '~/shared';
import { INFO_LEVEL_USER, UserRole } from '~/shared/constants/user.constants';
import { UserUpdateFormValues, userUpdateFormValueSchema } from '~/shared/schema/user.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';

export default function UserUpdate({
  user,
  setOpened
}: {
  user: UserDetail;
  setOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const openModal = useModalStore(s => s.open);
  const [error, setError] = useState<{ code: TRPCErrorCode | undefined; message: string }>({
    code: undefined,
    message: ''
  });
  const { data: session } = useSession();

  const pathname = usePathname();
  const formFields = useForm<UserUpdateFormValues>({
    resolver: zodResolver(userUpdateFormValueSchema)
  });

  const { getValues, setValue, reset, watch, formState, handleSubmit, control } = formFields;

  useEffect(() => {
    if (user?.id) {
      reset({
        ...user,
        dateOfBirth: user?.dateOfBirth ?? undefined,
        gender: user?.gender ?? undefined,
        phone: user?.phone ?? undefined,
        roleId: user?.roleId ?? undefined,
        avatarImage: user?.avatarImage
          ? {
              ...user?.avatarImage,
              altText: user?.avatarAltText || 'Ảnh đại diện của ' + user?.name,
              type: ImageType.THUMBNAIL,
              status: StatusImageAction.EXISTING,
              image: {
                url: user?.avatarImage?.url || '',
                publicId: user?.avatarImage?.publicId || ''
              }
            }
          : undefined,
        address: user?.address ?? undefined
      });
    }
  }, [user, reset]);
  const utils = api.useUtils();
  const upsertMutation = api.User.admin.update.useMutation({
    onSuccess: () => {
      NotifySuccess('Chúc mừng bạn thực hiện thao tác thành công.');
      setOpened(false);
      utils.User.admin.list.invalidate();
      utils.User.admin.getSummary.invalidate();
    },
    onError: e => {
      setError({
        code: e.data?.code,
        message: e.message
      });
      NotifyError(e.message);
    }
  });

  const onSubmit: SubmitHandler<UserUpdateFormValues> = async formData => {
    const imageFile = getValues('avatarImage.image.urlFile');
    const imagePublicId = getValues('avatarImage.image.publicId');
    const imageToSave = await handleUploadFromClient(imageFile, utils, {
      folder: EntityType.USER + '/' + ImageType.THUMBNAIL
    });
    await upsertMutation.mutateAsync({
      ...formData,
      id: user?.id ?? '',
      avatarImage: imageToSave
        ? {
            status: StatusImageAction.NEW,
            id: undefined,
            entityId: user?.id,
            entityType: EntityType.USER,
            altText: formData?.avatarImage?.altText || 'Ảnh đại diện của ' + (formData?.name || formData?.email),
            type: formData?.avatarImage?.type || ImageType.THUMBNAIL,
            image: { ...imageToSave }
          }
        : user?.avatarImage?.id && !imagePublicId
          ? {
              id: user?.avatarImage?.id,
              altText: '',
              entityId: user?.id,
              entityType: EntityType.USER,
              type: formData?.avatarImage?.type || ImageType.THUMBNAIL,
              status: StatusImageAction.DELETED,
              image: { url: '', publicId: '' }
            }
          : undefined
    });
  };
  const { data: fetchRoles, isLoading: rolesLoading } = api.Role.admin.list.useQuery({
    isAll: true,
    view: 'option',
    sort: []
  });
  const roles = (fetchRoles?.items ?? []) as RoleOption[];
  const [pointUserValue] = useDebouncedValue(watch('pointUser'), 500);

  useEffect(() => {
    const level = Object.values(INFO_LEVEL_USER).find(
      level => level.minPoint <= pointUserValue && level.maxPoint >= pointUserValue
    );
    setValue('level', level?.key || UserLevel.BRONZE);
  }, [pointUserValue]);

  if (rolesLoading) return <ModalUpsertSkeleton />;
  return (
    <FormProvider {...formFields}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid>
          <GridCol span={9}>
            <Grid gutter='md'>
              {error.code && (
                <GridCol span={12} className='flex justify-center'>
                  <Alert w={'100%'} variant='light' color='yellow' title='Cảnh báo' icon={<IconInfoCircle />}>
                    {error.message}
                  </Alert>
                </GridCol>
              )}
              <GridCol span={4}>
                <Controller
                  control={control}
                  name='name'
                  render={({ field, fieldState: { error } }) => (
                    <TextInput
                      {...field}
                      required
                      label='Tên'
                      placeholder='Nhập tên người dùng'
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>

              <GridCol span={4}>
                <Controller
                  control={control}
                  name='email'
                  render={({ field, fieldState: { error } }) => (
                    <TextInput
                      {...field}
                      type='email'
                      required
                      leftSection={<IconMail size={18} stroke={1.5} />}
                      label='Email'
                      placeholder='Nhập email người dùng'
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>

              <GridCol span={4}>
                <Controller
                  control={control}
                  name='phone'
                  render={({ field, fieldState: { error } }) => (
                    <TextInput
                      {...field}
                      label='Số điện thoại'
                      leftSection={<IconPhone size={18} stroke={1.5} />}
                      placeholder='Nhập số điện thoại người dùng'
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>

              <GridCol span={4}>
                <Controller
                  control={control}
                  name='roleId'
                  render={({ field, fieldState: { error } }) => (
                    <Select
                      label='Vai trò'
                      searchable
                      disabled={session?.user.role !== UserRole.ADMIN}
                      placeholder='Chọn vai trò'
                      {...field}
                      data={
                        roles.map((role: RoleOption) => ({
                          value: role.id,
                          label: role.viName || 'Khách hàng',
                          disabled: role.name === 'ADMIN'
                        })) || []
                      }
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>

              <GridCol span={4}>
                <Controller
                  control={control}
                  name='dateOfBirth'
                  render={({ field, fieldState: { error } }) => {
                    const dateValue = field.value ? new Date(field.value) : null;
                    return (
                      <DateTimePicker
                        valueFormat='DD-MM-YYYY'
                        leftSection={<IconCalendar size={18} stroke={1.5} />}
                        dropdownType='modal'
                        label='Năm sinh'
                        placeholder='Chọn năm sinh'
                        {...field}
                        value={dateValue}
                      />
                    );
                  }}
                />
              </GridCol>
              <GridCol span={4}>
                <Controller
                  control={control}
                  name='gender'
                  render={({ field, fieldState: { error } }) => (
                    <Select
                      placeholder='Giới tính'
                      searchable
                      label='Giới tính'
                      {...field}
                      data={[
                        { value: Gender.MALE, label: 'Nam' },
                        { value: Gender.FEMALE, label: 'Nữ' },
                        { value: Gender.OTHER, label: 'Khác' }
                      ]}
                    />
                  )}
                />
              </GridCol>
              <GridCol span={12}>
                <AddressSection cols={3} />
              </GridCol>
              <GridCol span={4}>
                <Controller
                  control={control}
                  name={`pointUser`}
                  defaultValue={0}
                  render={({ field, fieldState: { error } }) => (
                    <NumberInput
                      {...field}
                      disabled={session?.user.role !== UserRole.ADMIN}
                      defaultValue={0}
                      min={0}
                      label='Điểm tích lũy'
                      placeholder='Nhập điểm tích lũy'
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>
              <GridCol span={4}>
                <Controller
                  control={control}
                  name={`level`}
                  render={({ field, fieldState: { error } }) => (
                    <Select
                      {...field}
                      disabled={session?.user.role !== UserRole.ADMIN}
                      data={
                        Object.values(INFO_LEVEL_USER).map(level => ({ value: level.key, label: level.viName })) || [
                          { value: 0, label: 'Không cấp độ' }
                        ]
                      }
                      label='Cấp độ'
                      placeholder='Chọn cấp độ'
                      error={error?.message}
                    />
                  )}
                />
              </GridCol>
              {pathname.includes('/admin/user') && (
                <>
                  <GridCol span={4}>
                    <Controller
                      control={control}
                      name={`isActive`}
                      render={({ field, fieldState: { error } }) => (
                        <Switch
                          name={field.name}
                          checked={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          disabled={session?.user.role !== UserRole.ADMIN}
                          label='Trạng thái'
                          error={error?.message}
                        />
                      )}
                    />
                  </GridCol>
                </>
              )}

              <GridCol span={12}>
                <Button
                  type='submit'
                  className='mt-4'
                  loading={formState.isSubmitting}
                  disabled={!formState.isDirty}
                  fullWidth
                >
                  Tạo mới / Cập nhật
                </Button>
              </GridCol>
            </Grid>
          </GridCol>
          <GridCol span={3}>
            <Text size='sm' fw={500} mb={4}>
              Ảnh đại diện
            </Text>
            <Stack>
              <ThumbnailUpsert nameField={'avatarImage.image'} size={'100%'} />
              <Button
                variant='outline'
                size='sm'
                fullWidth
                onClick={async () =>
                  openModal('images_library', {
                    entityId: user?.id,
                    entityType: EntityType.USER,
                    initImageType: ImageType.THUMBNAIL,
                    onRefetch: () => {
                      utils.User.invalidate();
                    }
                  })
                }
              >
                Chọn ảnh từ thư viện
              </Button>
            </Stack>
          </GridCol>
        </Grid>
      </form>
    </FormProvider>
  );
}
