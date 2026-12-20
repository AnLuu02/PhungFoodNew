'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Grid,
  GridCol,
  MultiSelect,
  NumberInput,
  Select,
  Stack,
  Switch,
  TagsInput,
  Text,
  Textarea,
  TextInput
} from '@mantine/core';
import { EntityType, ImageType } from '@prisma/client';
import { IconCheck, IconX } from '@tabler/icons-react';
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import GalleryUpsert from '~/app/admin/product/components/forms/gallery-upsert';
import ThumbnailUpsert from '~/components/forms/image-form-upsert';
import { TiptapEditor } from '~/components/tiptap/tiptap-editor';
import { handleUploadFromClient, uploadMultipleToCloudinaryFromClient } from '~/lib/config/cloudinary/client';
import { seedRegions } from '~/lib/data/seed';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { toNumber } from '~/lib/utils/number';
import { MaterialOption, ProductDetail, StatusImageAction, SubCategoryDetail, UploadImageInput } from '~/shared';
import { ProductInput, productInputSchema } from '~/shared/schema/product.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';

export default function ProductUpsert({
  product,
  setOpened
}: {
  product?: ProductDetail;
  setOpened: Dispatch<SetStateAction<boolean>>;
}) {
  const openModal = useModalStore(s => s.open);

  const [imageDeleted, setImageDeleted] = useState<string[]>([]);
  const { data: subCategoryData } = api.SubCategory.list.useQuery({ isAll: true, sort: [], view: 'detail' });
  const { data: fetchMaterials } = api.Material.list.useQuery({ isAll: true, view: 'option', sort: [] });

  const subCategories = (subCategoryData?.items ?? []) as SubCategoryDetail[];
  const materials = (fetchMaterials?.items ?? []) as MaterialOption[];

  const formFields = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),
    defaultValues: {
      id: undefined,
      name: '',
      tag: '',
      description: '',
      price: 0,
      discount: 0,
      region: 'Miền Nam',
      availableQuantity: 0,
      soldQuantity: 0,
      tags: [],
      isActive: false,
      descriptionDetailJson: {},
      descriptionDetailHtml: '<p>Đang cập nhật</p>',
      thumbnail: undefined,
      thumbnailUrl: undefined,
      thumbnailAltText: undefined,
      gallery: [],
      subCategoryId: '',
      materials: []
    },
    mode: 'onChange'
  });

  const { thumbnail, gallery } = useMemo(() => {
    return (product?.imageForEntities ?? []).reduce(
      (acc: { thumbnail?: UploadImageInput; gallery: UploadImageInput[] }, item) => {
        const uploadImageInput: UploadImageInput = {
          ...item,
          status: StatusImageAction.EXISTING,
          entityId: product?.id ?? '',
          entityType: EntityType.PRODUCT,
          image: {
            ...item.image,
            publicId: item?.image?.publicId ?? ''
          }
        };

        if (item.type === ImageType.THUMBNAIL) acc.thumbnail = uploadImageInput;
        else if (item.type === ImageType.GALLERY) acc.gallery.push(uploadImageInput);
        return acc;
      },
      { thumbnail: undefined, gallery: [] }
    );
  }, [product?.imageForEntities]);

  useEffect(() => {
    if (product) {
      formFields.reset({
        ...product,
        price: toNumber(product?.price, 0),
        discount: toNumber(product?.discount, 0),
        subCategoryId: product?.subCategory?.id,
        materials: product.materials.map(material => material.id),
        descriptionDetailJson: product?.descriptionDetailJson || {},
        descriptionDetailHtml: product?.descriptionDetailHtml || '<p>Đang cập nhật</p>',
        thumbnailUrl: product?.thumbnailUrl ?? undefined,
        thumbnailAltText: product?.thumbnailAltText ?? undefined,
        thumbnail,
        gallery
      });
    }
  }, [product, formFields.reset, thumbnail, gallery]);

  const utils = api.useUtils();
  const updateMutation = api.Product.upsert.useMutation({
    onSuccess: () => {
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      setOpened(false);
      utils.Product.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });

  const onSubmit: SubmitHandler<ProductInput> = async formData => {
    const thumbnailFile = formFields.getValues('thumbnail.image.urlFile');
    const thumbnailPublicId = formFields.getValues('thumbnail.image.publicId');
    const galleryInputFile = formFields.getValues('galleryInput');
    const thumbnailToSave = thumbnailFile
      ? await handleUploadFromClient(thumbnailFile, utils, {
          folder: EntityType.PRODUCT + '/' + ImageType.THUMBNAIL
        })
      : undefined;
    const galleryToSave =
      galleryInputFile && galleryInputFile?.length > 0
        ? await uploadMultipleToCloudinaryFromClient(galleryInputFile, utils, {
            folder: EntityType.PRODUCT + '/' + ImageType.GALLERY
          })
        : [];

    const thumbnailItem = product?.imageForEntities?.find(item => item?.type === ImageType.THUMBNAIL);

    let formDataWithImageUrlAsString = {
      ...formData,
      thumbnailUrl: thumbnailToSave?.url ? thumbnailToSave?.url : undefined,
      thumbnailAltText: thumbnailToSave?.url ? 'Ảnh thumbnail của sản phẩm ' + formData?.name : undefined,
      imageForEntities: []
    };

    let imageForEntities: UploadImageInput[] = formDataWithImageUrlAsString.imageForEntities;

    if (thumbnailToSave) {
      imageForEntities.push({
        altText: thumbnailItem?.altText || 'Ảnh chính của sản phẩm ' + product?.name,
        type: thumbnailItem?.type ?? ImageType.THUMBNAIL,
        status: StatusImageAction.NEW,
        entityId: formData?.id ?? product?.id ?? '',
        entityType: EntityType.PRODUCT,
        image: {
          ...thumbnailToSave,
          id: undefined
        }
      });

      if (thumbnailItem?.image?.publicId) {
        imageForEntities.push({
          id: thumbnailItem?.id,
          status: StatusImageAction.DELETED,
          altText: '',
          type: thumbnailItem?.type ?? ImageType.THUMBNAIL,
          entityId: formData?.id ?? product?.id ?? '',
          entityType: EntityType.PRODUCT,
          image: {
            ...thumbnailToSave
          }
        });
      }

      if (thumbnailItem?.id && !thumbnailPublicId) {
        imageForEntities.push({
          id: thumbnailItem?.id,
          type: ImageType.THUMBNAIL,
          status: StatusImageAction.DELETED,
          altText: '',
          entityId: formData?.id ?? product?.id ?? '',
          entityType: EntityType.PRODUCT,
          image: { ...thumbnailToSave }
        });
      }
    }

    (galleryToSave ?? []).map((item, index: number) =>
      item
        ? imageForEntities.push({
            type: ImageType.GALLERY,
            altText: `Ảnh bổ sung ${index + 1} của sản phẩm ` + product?.name,
            status: StatusImageAction.NEW,
            entityId: formData?.id ?? product?.id ?? '',
            entityType: EntityType.PRODUCT,
            image: {
              ...item,
              id: undefined
            }
          })
        : undefined
    );

    imageDeleted.map(imageForEntityId =>
      imageForEntities.push({
        id: imageForEntityId,
        type: ImageType.GALLERY,
        entityId: formData?.id ?? product?.id ?? '',
        entityType: EntityType.PRODUCT,
        altText: '',
        status: StatusImageAction.DELETED,
        image: { url: '', publicId: '' }
      })
    );

    await updateMutation.mutateAsync({
      ...formDataWithImageUrlAsString,
      id: formData?.id || '',
      descriptionDetailJson: formData.descriptionDetailJson,
      descriptionDetailHtml: formData.descriptionDetailHtml,
      thumbnailUrl: thumbnailItem?.image?.url
    });
  };
  useEffect(() => {
    const handleSubmitForm = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        formFields.handleSubmit(onSubmit)();
      }
    };
    window.addEventListener('keypress', handleSubmitForm);
    return () => {
      window.removeEventListener('keypress', handleSubmitForm);
    };
  }, []);
  return (
    <FormProvider {...formFields}>
      <form onSubmit={formFields.handleSubmit(onSubmit)} className='w-full'>
        <Grid w={'100%'}>
          <GridCol span={6}>
            <Stack>
              <ThumbnailUpsert nameField='thumbnail.image' />
              <Button
                variant='outline'
                size='sm'
                fullWidth
                className='w-[max-content]'
                onClick={async () =>
                  openModal('images_library', {
                    entityId: product?.id,
                    entityType: EntityType.PRODUCT,
                    initImageType: ImageType.THUMBNAIL,
                    onRefetch: () => {
                      utils.Product.invalidate();
                    }
                  })
                }
              >
                Chọn ảnh từ thư viện
              </Button>
            </Stack>
          </GridCol>
          <GridCol span={12}>
            <Stack>
              <GalleryUpsert onDeleted={imgPublicIds => setImageDeleted(imgPublicIds)} />
              <Button
                variant='outline'
                className='w-[max-content]'
                size='sm'
                fullWidth
                onClick={async () =>
                  openModal('images_library', {
                    entityId: product?.id,
                    entityType: EntityType.PRODUCT,
                    initImageType: ImageType.GALLERY,
                    onRefetch: () => {
                      utils.Product.invalidate();
                    }
                  })
                }
              >
                Chọn ảnh từ thư viện
              </Button>
            </Stack>
          </GridCol>
          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='name'
              render={({ field, formState: { errors } }) => (
                <TextInput
                  {...field}
                  label='Tên sản phẩm'
                  placeholder='Nhập tên sản phẩm'
                  error={errors.name?.message}
                />
              )}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Controller
              name='subCategoryId'
              control={formFields.control}
              render={({ field, formState: { errors } }) => (
                <Select
                  label='Danh mục'
                  placeholder=' Chọn danh mục'
                  searchable
                  data={subCategories.map(category => ({
                    value: category.id,
                    label: category.name + ` (${category.category.name})`
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.subCategoryId?.message}
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={6}>
            <Controller
              name='materials'
              control={formFields.control}
              render={({ field, formState: { errors } }) => (
                <MultiSelect
                  label='Nguyên liệu'
                  placeholder='Chọn nguyên liệu'
                  searchable
                  data={materials?.map(material => ({
                    value: material.id,
                    label: material.name
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.materials?.message}
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='price'
              render={({ field, formState: { errors } }) => (
                <NumberInput
                  thousandSeparator=','
                  hideControls
                  label='Giá tiền'
                  placeholder='Nhập giá tiền'
                  error={errors.price?.message}
                  {...field}
                />
              )}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='discount'
              render={({ field, formState: { errors } }) => (
                <NumberInput
                  thousandSeparator=','
                  hideControls
                  label='Giảm giá'
                  placeholder='Nhập giảm giá'
                  error={errors.discount?.message}
                  {...field}
                />
              )}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='region'
              render={({ field, formState: { errors } }) => (
                <Select
                  label='Vùng miền'
                  placeholder='Chọn vùng miền'
                  searchable
                  data={seedRegions?.map(region => ({
                    value: region.value,
                    label: region.label
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.region?.message}
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='availableQuantity'
              render={({ field, formState: { errors } }) => (
                <NumberInput
                  thousandSeparator=','
                  hideControls
                  label='Số lượng khả dụng'
                  placeholder='Nhập Số lượng khả dụng'
                  error={errors.availableQuantity?.message}
                  {...field}
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='soldQuantity'
              defaultValue={0}
              render={({ field, formState: { errors } }) => (
                <NumberInput
                  {...field}
                  thousandSeparator=','
                  hideControls
                  value={field.value ?? 0}
                  onChange={val => field.onChange(val ? Number(val) : 0)}
                  min={0}
                  label='Số lượng đã bán'
                  placeholder='Số lượng đã bán'
                  error={errors.soldQuantity?.message}
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={6}>
            <Controller
              control={formFields.control}
              name='isActive'
              render={({ field, formState: { errors } }) => (
                <Switch
                  label='Trạng thái (Ẩn / Hiện)'
                  error={errors.isActive?.message}
                  checked={field.value}
                  onChange={event => {
                    const checked = event.target.checked;
                    field.onChange(checked);
                  }}
                  thumbIcon={
                    !!field.value ? (
                      <IconCheck size={12} color='var(--mantine-color-teal-6)' stroke={3} />
                    ) : (
                      <IconX size={12} color='var(--mantine-color-red-6)' stroke={3} />
                    )
                  }
                />
              )}
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <Controller
              control={formFields.control}
              name='tags'
              render={({ field, formState: { errors } }) => (
                <TagsInput {...field} label='Gắn tag cho sản phẩm' placeholder='Gắn tag cho sản phẩm' clearable />
              )}
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <Controller
              control={formFields.control}
              name='description'
              render={({ field, formState: { errors } }) => (
                <Textarea label='Mô tả' placeholder='Nhập mô tả' {...field} value={field?.value ?? undefined} />
              )}
            />
          </Grid.Col>

          <Grid.Col span={12}>
            <Text fw={600} size='lg'>
              Mô tả chi tiết
            </Text>
            <Controller
              control={formFields.control}
              name='descriptionDetailJson'
              render={({ field, formState: { errors } }) => (
                <TiptapEditor
                  value={field.value}
                  onChange={value => {
                    field.onChange(value.json);
                    formFields.setValue('descriptionDetailHtml', value.html);
                  }}
                />
              )}
            />
          </Grid.Col>
          <Button type='submit' className='mt-4' loading={formFields.formState.isSubmitting} fullWidth>
            Tạo mới / Cập nhật
          </Button>
        </Grid>
      </form>
    </FormProvider>
  );
}
