'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Grid, GridCol, Paper, Select, Stack, Switch, Text, Textarea, TextInput } from '@mantine/core';
import { EntityType, ImageType } from '@prisma/client';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import ThumbnailUpsert from '~/components/forms/image-form-upsert';
import { handleUploadFromClient, UploadedImage } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { CategorySafe, StatusImageAction, SubCategorySafe } from '~/shared';
import { SubCategoryFormValues, subCategoryFormValueSchema } from '~/shared/schema/subCategory.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';

export default function SubCategoryUpsert({
  subCategory,
  setOpened
}: {
  subCategory?: SubCategorySafe;
  setOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const openModal = useModalStore(s => s.open);
  const { data: categoryData, isLoading } = api.Category.list.useQuery({ isAll: true, sort: [], view: 'safe' });

  const categories = (categoryData?.items ?? []) as CategorySafe[];

  const formFields = useForm<SubCategoryFormValues>({
    resolver: zodResolver(subCategoryFormValueSchema),
    defaultValues: {
      id: undefined,
      name: '',
      tag: undefined,
      isActive: true,
      description: undefined,
      categoryId: undefined,
      thumbnail: undefined
    }
  });
  const { reset, handleSubmit, control, getValues, formState } = formFields;

  useEffect(() => {
    if (subCategory) {
      reset({
        ...subCategory,
        categoryId: subCategory?.category?.id ?? undefined,
        thumbnail: subCategory?.image
          ? { ...subCategory?.image, altText: subCategory?.image?.altText ?? undefined }
          : undefined
      });
    }
  }, [subCategory, reset]);

  const utils = api.useUtils();
  const updateMutation = api.SubCategory.upsert.useMutation({
    onSuccess: () => {
      utils.SubCategory.invalidate();
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      setOpened(false);
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  const onSubmit: SubmitHandler<SubCategoryFormValues> = async formData => {
    const acceptedFiles = getValues('thumbnail.image.urlFile');
    const imagePublicId = getValues('thumbnail.image.publicId');
    let imagesToSave: UploadedImage | undefined = acceptedFiles
      ? await handleUploadFromClient(acceptedFiles, utils, {
          folder: EntityType.CATEGORY + '/' + ImageType.THUMBNAIL
        })
      : undefined;
    await updateMutation.mutateAsync({
      ...formData,
      thumbnail: imagesToSave
        ? {
            status: StatusImageAction.NEW,
            id: undefined,
            altText: formData?.thumbnail?.altText || 'Ảnh của danh mục ' + (formData?.name || ''),
            type: formData?.thumbnail?.type || ImageType.THUMBNAIL,
            entityType: EntityType.CATEGORY,
            entityId: subCategory?.id ?? '',
            image: { ...imagesToSave }
          }
        : subCategory?.image?.id && !imagePublicId
          ? {
              id: subCategory?.image?.id,
              altText: formData?.thumbnail?.altText || 'Ảnh của danh mục ' + (formData?.name || ''),
              type: formData?.thumbnail?.type || ImageType.THUMBNAIL,
              status: StatusImageAction.DELETED,
              entityType: EntityType.CATEGORY,
              entityId: subCategory?.id ?? '',
              image: { url: '', publicId: '' }
            }
          : undefined
    });
  };

  return (
    <FormProvider {...formFields}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid>
          <GridCol span={12}>
            <Grid gutter='md'>
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Grid gutter='sm'>
                  <Grid.Col span={12}>
                    <Controller
                      name='categoryId'
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <Select
                          disabled={isLoading}
                          label='Danh mục chính'
                          placeholder='Chọn danh mục cha'
                          data={categories.map(c => ({ value: c.id, label: c.name }))}
                          {...field}
                          error={error?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='name'
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <TextInput
                          {...field}
                          required
                          label='Tên danh mục'
                          placeholder='Ví dụ: Đồ gia dụng'
                          error={error?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='description'
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <Textarea
                          label='Mô tả'
                          placeholder='Mô tả ngắn về danh mục này...'
                          rows={3}
                          {...field}
                          value={field?.value ?? undefined}
                          error={error?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='isActive'
                      control={control}
                      render={({ field }) => (
                        <Paper withBorder p='xs'>
                          <Switch
                            label='Trạng thái hoạt động'
                            description='Cho phép hiển thị danh mục này ngoài cửa hàng'
                            checked={field.value}
                            onChange={e => field.onChange(e.currentTarget.checked)}
                          />
                        </Paper>
                      )}
                    />
                  </Grid.Col>
                </Grid>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Text size='sm' fw={500} mb={4}>
                  Ảnh đại diện
                </Text>
                <Stack>
                  <ThumbnailUpsert nameField='thumbnail.image' size={'100%'} />
                  <Button
                    variant='outline'
                    size='sm'
                    fullWidth
                    onClick={async () =>
                      openModal('images_library', {
                        entityId: subCategory?.id,
                        entityType: EntityType.CATEGORY,
                        initImageType: ImageType.THUMBNAIL,
                        onRefetch: () => {
                          utils.SubCategory.invalidate();
                        }
                      })
                    }
                  >
                    Chọn ảnh từ thư viện
                  </Button>
                </Stack>
              </Grid.Col>
            </Grid>
          </GridCol>
          <GridCol>
            <Button
              type='submit'
              className='mt-4'
              loading={formState.isSubmitting}
              fullWidth
              disabled={!formState.isDirty}
            >
              Tạo mới / Cập nhật
            </Button>
          </GridCol>
        </Grid>
      </form>
    </FormProvider>
  );
}
