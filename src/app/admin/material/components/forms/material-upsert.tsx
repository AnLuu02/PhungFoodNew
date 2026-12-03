'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Grid, GridCol, Select, Textarea, TextInput } from '@mantine/core';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { MaterialSafe } from '~/shared';
import { categoryMaterials } from '~/shared/constants/common.constants';
import { baseMaterialSchema, MaterialInput } from '~/shared/schema/material.schema';
import { api } from '~/trpc/react';

export default function MaterialUpsert({
  materialId,
  setOpened
}: {
  materialId?: string;
  setOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const { data } = api.Material.getByIdOrTag.useQuery(
    { key: String(materialId), view: 'safe' },
    { enabled: !!materialId }
  );

  const material = data as MaterialSafe;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset
  } = useForm<MaterialInput>({
    resolver: zodResolver(baseMaterialSchema),
    defaultValues: {
      id: undefined,
      name: '',
      category: '',
      tag: '',
      description: ''
    }
  });
  useEffect(() => {
    if (material) {
      reset({
        id: material?.id || '',
        name: material?.name,
        tag: material?.tag || '',
        description: material?.description || '',
        category: material?.category
      });
    }
  }, [material, reset]);

  const utils = api.useUtils();
  const updateMutation = api.Material.upsert.useMutation({
    onSuccess: () => {
      setOpened(false);
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      utils.Material.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });

  const onSubmit: SubmitHandler<MaterialInput> = async formData => {
    await updateMutation.mutateAsync(formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid gutter='md'>
        <GridCol span={6}>
          <Controller
            control={control}
            name='name'
            render={({ field }) => (
              <TextInput
                {...field}
                label='Tên nguyên liệu'
                size='sm'
                placeholder='Nhập tên nguyên liệu'
                error={errors.name?.message}
              />
            )}
          />
        </GridCol>

        <GridCol span={6}>
          <Controller
            control={control}
            name='category'
            render={({ field }) => (
              <Select
                label='Loại nguyên liệu'
                placeholder='Chọn loại nguyên liệu'
                searchable
                data={Object.entries(categoryMaterials)?.map(([value, label]) => ({
                  value,
                  label
                }))}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.category?.message}
              />
            )}
          />
        </GridCol>
        <GridCol span={12}>
          <Controller
            control={control}
            name='description'
            render={({ field }) => (
              <Textarea
                size='sm'
                label='Mô tả'
                placeholder='Nhập mô tả'
                error={errors.description?.message}
                {...field}
              />
            )}
          />
        </GridCol>
      </Grid>
      <Button type='submit' className='mt-4' loading={isSubmitting} fullWidth disabled={!isDirty}>
        Tạo mới
      </Button>
    </form>
  );
}
