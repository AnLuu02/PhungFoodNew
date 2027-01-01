'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ActionIcon, Badge, Box, Button, Group, Paper, Stack, Text, Title, Tooltip } from '@mantine/core';
import { IconArrowLeft, IconDeviceFloppy, IconRefresh } from '@tabler/icons-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FormProvider, useFieldArray, useForm, useFormState, useWatch } from 'react-hook-form';
import { useImageUpload } from '~/components/hooks/use-image-upload';
import LoadingSpiner from '~/components/loading/loading-spinner';
import { handleUploadFromClient } from '~/lib/config/cloudinary/client';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import {
  BannerRole,
  BannerSectionDetail,
  BannerSectionFormValues,
  bannerSectionFormValueSchema,
  BannerSectionItemFormValues,
  BannerSectionItemInput,
  EntityType,
  ImageType,
  StatusImageAction
} from '~/shared';
import { api } from '~/trpc/react';
import { cloneBannerSection } from '../banner-section.helpers';
import { MixGroups } from '../banner-section.types';
import { createEmptyItem } from './banner-section.constants';
import { DEFAULT_BANNER_SECTION } from './banner-section.defaults';
import { BannerItemsPanel } from './layouts/banner-items-panel';
import { SectionInfoCard } from './layouts/section-info-card';
import { SidebarPanel } from './layouts/sidebar-panel';
import { SectionSettings } from './settings';

export default function BannerSectionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const sectionId = params.id;
  const isCreating = sectionId === 'new';

  const { data, isLoading } = !isCreating
    ? api.Banner.getById.useQuery({ id: sectionId, view: 'detail' }, { enabled: !!sectionId })
    : { data: undefined, isLoading: false };

  const { data: restaurant } = api.Restaurant.getRestaurantInfo.useQuery({
    view: 'option'
  });

  const banner = data as BannerSectionDetail;
  const imageDeleteRef = useRef(new Map<string, BannerSectionItemInput>());
  const [collapsedItems, setCollapsedItems] = useState<Set<string>>(() => new Set());

  const form = useForm<BannerSectionFormValues>({
    resolver: zodResolver(bannerSectionFormValueSchema),
    defaultValues: DEFAULT_BANNER_SECTION,
    mode: 'onBlur'
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'items'
  });

  const bannerSectionType = useWatch({ control: form.control, name: 'type' });
  const isActive = useWatch({ control: form.control, name: 'isActive' });
  const watchedItems = useWatch({ control: form.control, name: 'items' }) ?? [];

  const initFormRef = useRef<{
    sectionId: string;
    value: BannerSectionFormValues;
  } | null>(null);

  const { isDirty: isFormDirty } = useFormState({ control: form.control });

  const handleReset = () => {
    if (isCreating) {
      form.reset(DEFAULT_BANNER_SECTION);
      return;
    }

    if (!initFormRef.current) return;

    const restoredValue = cloneBannerSection(initFormRef.current.value);

    form.reset(restoredValue);
  };

  const mixGroups: MixGroups = useMemo(() => {
    const carousel: number[] = [];
    const rightTop: number[] = [];
    const leftTop: number[] = [];
    const rightBottom: number[] = [];
    const leftBottom: number[] = [];

    watchedItems.forEach((item, index) => {
      switch (item?.role) {
        case BannerRole.SLIDE:
          carousel.push(index);
          break;
        case BannerRole.SIDE_FIXED_RIGHT_TOP:
          rightTop.push(index);
          break;
        case BannerRole.SIDE_FIXED_RIGHT_BOTTOM:
          rightBottom.push(index);
          break;
        case BannerRole.SIDE_FIXED_LEFT_TOP:
          leftTop.push(index);
          break;
        case BannerRole.SIDE_FIXED_LEFT_BOTTOM:
          leftBottom.push(index);
          break;
      }
    });

    return { carousel, rightTop, rightBottom, leftTop, leftBottom };
  }, [watchedItems]);

  useEffect(() => {
    if (isCreating || isLoading || !banner) return;

    const items: BannerSectionItemFormValues[] = (banner.items ?? []).map(
      (bi, index) =>
        ({
          ...bi,
          thumbnailFormValue: {
            ...bi.thumbnail,
            type: ImageType.THUMBNAIL,
            status: StatusImageAction.EXISTING,
            altText: bi?.thumbnail?.altText ?? '',
            publicId: bi?.thumbnail?.publicId ?? '',
            url: bi?.thumbnail?.url ?? ''
          },
          originIndex: index
        }) as BannerSectionItemFormValues
    );

    const nextValues = { ...banner, settings: banner?.settings as any, items } as BannerSectionFormValues;
    form.reset(nextValues);

    const isNewField = !initFormRef.current || initFormRef.current.sectionId !== sectionId;

    if (isNewField || !isFormDirty) {
      initFormRef.current = {
        sectionId,
        value: cloneBannerSection(nextValues)
      };
    }
  }, [banner]);

  const mutationUpsertBanner = api.Banner.upsertBanner.useMutation({
    onSuccess: () => {
      NotifySuccess('Lưu cấu hình thành công.', 'Thay đổi cấu hình banner thành công.');
    },
    onError: e => {
      NotifyError();
      console.log(e?.message);
    }
  });

  const activeCount = useMemo(() => watchedItems.filter(item => item?.isActive).length, [watchedItems]);
  const itemLimit = bannerSectionType === 'SINGLE_BANNER' ? 1 : 20;
  const canAddItem = fields.length < itemLimit;

  const getRoleCount = (role: BannerRole) => watchedItems.filter(item => item?.role === role).length;

  const canAddRole = (role: BannerRole) => {
    if (fields.length >= itemLimit) return false;
    if (role === BannerRole.SIDE_FIXED_RIGHT_TOP || role === BannerRole.SIDE_FIXED_RIGHT_BOTTOM) {
      return getRoleCount(role) < 1;
    }
    return true;
  };

  const handleAddItemByRole = (role: BannerRole) => {
    if (fields.length >= itemLimit) return;
    append({ ...createEmptyItem(fields.length), role });
  };

  const toggleItemCollapse = (itemId: string) => {
    setCollapsedItems(previous => {
      const next = new Set(previous);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const handleAddItem = () => {
    if (!canAddItem) return;
    append(createEmptyItem(fields.length));
  };

  const handleRemoveItem = (index: number) => {
    remove(index);
    const currentItems = form.getValues('items');
    currentItems.forEach((_, i) => form.setValue(`items.${i}.sortOrder`, i));
  };

  const handleDuplicateItem = (index: number) => {
    if (!canAddItem) return;
    const source = form.getValues(`items.${index}`);
    append({
      ...source,
      id: undefined,
      sortOrder: fields.length,
      altText: `${source.altText} (Copy)`
    });
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    move(index, target);
    const currentItems = form.getValues('items');
    currentItems.forEach((_, i) => form.setValue(`items.${i}.sortOrder`, i));
  };

  const collapseAllItems = () => setCollapsedItems(new Set(fields.map(item => item.id)));
  const expandAllItems = () => setCollapsedItems(new Set());

  const utils = api.useUtils();

  const handleSave = form.handleSubmit(async values => {
    const uploadPromises: Promise<BannerSectionItemInput>[] = [];

    for (const item of values.items) {
      const file = item?.thumbnailFormValue?.urlFile;
      if (!file) continue;

      uploadPromises.push(
        (async () => {
          const imageToSave = await handleUploadFromClient(file, utils, {
            folder: EntityType.BANNER
          });
          return {
            ...item,
            thumbnailUrl: imageToSave?.url,
            thumbnailAltText: item?.altText,
            thumbnail: {
              ...imageToSave,
              altText: item.altText,
              type: ImageType.THUMBNAIL,
              status: StatusImageAction.NEW
            }
          };
        })()
      );
    }

    const bannerSectionItemNewPayload = await Promise.all(uploadPromises);

    const imageDeletePayload = Array.from(imageDeleteRef.current.values());

    await mutationUpsertBanner.mutateAsync({
      ...values,
      id: banner?.id,
      items: [...bannerSectionItemNewPayload, ...imageDeletePayload]
    });
  });

  const { isValidating, handleFileChange } = useImageUpload({
    minWidth: 1200,
    minHeight: 400,
    minSizeKB: 50
  });
  const watchedType = useWatch({
    control: form.control,
    name: 'type'
  });
  if (isLoading) return <LoadingSpiner />;

  return (
    <FormProvider {...form}>
      <Box className='min-h-screen'>
        <Stack gap='lg' pb='xl'>
          <Paper withBorder px='md' py='sm' className='sticky top-0 z-10 backdrop-blur-md'>
            <Group justify='space-between' align='center' wrap='wrap' gap='sm'>
              <Group gap='sm' wrap='nowrap'>
                <Tooltip label='Quay lại danh sách'>
                  <ActionIcon variant='default' size='lg' onClick={() => router.back()}>
                    <IconArrowLeft size={18} />
                  </ActionIcon>
                </Tooltip>

                <Box>
                  <Group gap='xs' align='center'>
                    <Title order={2} size='h4' lh={1.2} className='tracking-tight text-slate-900 dark:text-[#C9C9BF]'>
                      {isCreating ? 'Tạo khu vực banner mới' : 'Quản lý khu vực banner'}
                    </Title>

                    <Badge
                      color={isActive ? 'teal' : 'gray'}
                      size='md'
                      leftSection={
                        <Box className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-mainColor' : 'bg-[#9ca3af]'}`} />
                      }
                      className={
                        isActive
                          ? 'bg-teal-50 text-teal-700 dark:bg-mainColor/15 dark:text-mainColor'
                          : 'bg-slate-100 text-slate-600 dark:bg-[#333333] dark:text-[#9ca3af]'
                      }
                    >
                      {isActive ? 'Hoạt động' : 'Tạm dừng'}
                    </Badge>
                  </Group>

                  <Text size='xs' mt={2} className='text-slate-500 dark:text-[#9ca3af]'>
                    Quản lý ấn phẩm truyền thông, bố cục và lịch phát sóng chiến dịch.
                  </Text>
                </Box>
              </Group>

              <Group gap='xs'>
                <Button
                  variant='transparent'
                  leftSection={<IconRefresh size={16} />}
                  onClick={handleReset}
                  disabled={!isFormDirty}
                  visibleFrom='sm'
                >
                  Đặt lại
                </Button>

                <Button
                  leftSection={<IconDeviceFloppy size={16} />}
                  onClick={handleSave}
                  loading={form.formState.isSubmitting}
                  disabled={!form.formState.isDirty}
                >
                  Lưu thay đổi
                </Button>
              </Group>
            </Group>
          </Paper>

          <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]'>
            <Stack gap='lg'>
              <SectionInfoCard restaurant={restaurant} onChanged={() => {}} />
              <SectionSettings type={watchedType} />
              <BannerItemsPanel
                fields={fields}
                watchedItems={watchedItems}
                bannerSectionType={bannerSectionType}
                mixGroups={mixGroups}
                itemLimit={itemLimit}
                canAddItem={canAddItem}
                collapsedItems={collapsedItems}
                isValidating={isValidating}
                canAddRole={canAddRole}
                onAddItem={handleAddItem}
                onAddItemByRole={handleAddItemByRole}
                onCollapseAll={collapseAllItems}
                onExpandAll={expandAllItems}
                onToggleCollapse={toggleItemCollapse}
                onMoveItem={handleMoveItem}
                onDuplicateItem={handleDuplicateItem}
                onRemoveItem={handleRemoveItem}
                onFileChange={handleFileChange}
                imageDeleteRef={imageDeleteRef}
              />
            </Stack>

            <SidebarPanel
              fields={fields}
              watchedItems={watchedItems}
              bannerSectionType={bannerSectionType}
              isActive={isActive}
              activeCount={activeCount}
              mixGroups={mixGroups}
              onSave={handleSave}
            />
          </div>
        </Stack>
      </Box>
    </FormProvider>
  );
}
