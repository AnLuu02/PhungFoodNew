'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Grid, GridCol, Paper, Select, Stack, Switch, Text, Textarea, TextInput } from '@mantine/core';
import { EntityType, ImageType } from '@prisma/client';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import ThumbnailUpsert from '~/components/forms/image-form-upsert';
import { ModalUpsertSkeleton } from '~/components/forms/modal-upsert-skeleton';
import { handleUploadFromClient, UploadedImage } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { CategorySafe } from '~/shared';
import { StatusImageAction } from '~/shared/schema/image.info.schema';
import { SubCategoryInput, subCategoryInputSchema } from '~/shared/schema/subCategory.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';

export default function SubCategoryUpsert({
  subCategoryId,
  setOpened
}: {
  subCategoryId?: string;
  setOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const openModal = useModalStore(s => s.open);
  const { data: categoryData, isLoading } = api.Category.list.useQuery({ isAll: true, sort: [], view: 'safe' });
  const { data, isLoading: isLoadingDataSubCategory } = api.SubCategory.getByIdOrTag.useQuery(String(subCategoryId), {
    enabled: !!subCategoryId
  });

  const categories = (categoryData?.items ?? []) as CategorySafe[];

  const formFields = useForm<SubCategoryInput>({
    resolver: zodResolver(subCategoryInputSchema),
    defaultValues: {
      id: undefined,
      name: '',
      tag: undefined,
      isActive: true,
      description: '',
      categoryId: undefined,
      image: undefined
    }
  });

  useEffect(() => {
    if (data) {
      formFields.reset({
        id: data?.id,
        name: data?.name,
        isActive: data?.isActive,
        tag: data?.tag,
        description: data?.description || '',
        categoryId: data?.category?.id as string,
        image: data?.image ? data?.image : undefined
      } as any);
    }
  }, [data, formFields.reset]);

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
  const onSubmit: SubmitHandler<SubCategoryInput> = async formData => {
    const acceptedFiles = formFields.getValues('image.urlFile');
    const imagePublicId = formFields.getValues('image.publicId');
    let imagesToSave: UploadedImage | undefined = acceptedFiles
      ? await handleUploadFromClient(acceptedFiles, utils, {
          folder: EntityType.CATEGORY + '/' + ImageType.THUMBNAIL
        })
      : undefined;
    await updateMutation.mutateAsync({
      ...formData,
      image: imagesToSave
        ? {
            ...imagesToSave,
            status: StatusImageAction.NEW,
            id: undefined,
            altText: formData?.image?.altText || 'Ảnh của danh mục ' + (formData?.name || ''),
            type: formData?.image?.type || ImageType.THUMBNAIL
          }
        : data?.image?.id && !imagePublicId
          ? {
              id: data?.image?.id,
              status: StatusImageAction.DELETED
            }
          : undefined
    });
  };

  if (isLoadingDataSubCategory) return <ModalUpsertSkeleton />;

  return (
    <FormProvider {...formFields}>
      <form onSubmit={formFields.handleSubmit(onSubmit)}>
        <Grid>
          <GridCol span={12}>
            <Grid gutter='md'>
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Grid gutter='sm'>
                  <Grid.Col span={12}>
                    <Controller
                      name='categoryId'
                      control={formFields.control}
                      render={({ field, formState: { errors } }) => (
                        <Select
                          disabled={isLoading}
                          label='Danh mục chính'
                          placeholder='Chọn danh mục cha'
                          data={categories.map(c => ({ value: c.id, label: c.name }))}
                          {...field}
                          error={errors.categoryId?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='name'
                      control={formFields.control}
                      render={({ field, formState: { errors } }) => (
                        <TextInput
                          {...field}
                          required
                          label='Tên danh mục'
                          placeholder='Ví dụ: Đồ gia dụng'
                          error={errors.name?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='description'
                      control={formFields.control}
                      render={({ field, formState: { errors } }) => (
                        <Textarea
                          label='Mô tả'
                          placeholder='Mô tả ngắn về danh mục này...'
                          rows={3}
                          {...field}
                          error={errors.description?.message}
                        />
                      )}
                    />
                  </Grid.Col>

                  <Grid.Col span={12}>
                    <Controller
                      name='isActive'
                      control={formFields.control}
                      render={({ field, formState: { errors } }) => (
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
                  <ThumbnailUpsert nameField='image' size={'100%'} />
                  <Button
                    variant='outline'
                    size='sm'
                    fullWidth
                    onClick={async () =>
                      openModal('images_library', {
                        entityId: data?.id,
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
              loading={formFields.formState.isSubmitting}
              fullWidth
              disabled={!formFields.formState.isDirty}
            >
              Tạo mới / Cập nhật
            </Button>
          </GridCol>
        </Grid>
      </form>
    </FormProvider>
  );
}
