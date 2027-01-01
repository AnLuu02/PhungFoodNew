'use client';

import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Center,
  Divider,
  FileInput,
  Group,
  Image,
  NumberInput,
  Paper,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  Tooltip
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import {
  IconArrowDown,
  IconArrowUp,
  IconCalendar,
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconCopy,
  IconPhoto,
  IconRefresh,
  IconTrash
} from '@tabler/icons-react';
import { MutableRefObject, useEffect, useRef } from 'react';
import { Controller, useFormContext, useFormState } from 'react-hook-form';
import {
  BannerSectionFormValues,
  BannerSectionItemFormValues,
  BannerSectionItemInput,
  BannerSectionType,
  StatusImageAction
} from '~/shared';
import { cloneBannerItem, hasDirtyField } from '../../banner-section.helpers';
import { ROLE_OPTIONS_BY_TYPE } from '../banner-section.constants';
import { FormLabel } from './shared';

interface BannerItemCardProps {
  index: number;
  fieldId: string;
  totalItems: number;
  bannerSectionType: BannerSectionType;
  currentItem?: BannerSectionItemFormValues;
  isCollapsed: boolean;
  canAddItem: boolean;
  isValidating: boolean;
  onToggleCollapse: (itemId: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDuplicate: (index: number) => void;
  onRemove: (index: number) => void;
  onFileChange: (value: File | null) => void;
  imageDeleteRef: MutableRefObject<Map<string, BannerSectionItemInput>>;
}

export function BannerItemCard({
  index,
  fieldId,
  totalItems,
  bannerSectionType,
  currentItem,
  isCollapsed,
  canAddItem,
  isValidating,
  onToggleCollapse,
  onMove,
  onDuplicate,
  onRemove,
  onFileChange,
  imageDeleteRef
}: BannerItemCardProps) {
  const form = useFormContext<BannerSectionFormValues>();

  const initItemRef = useRef<{
    fieldId: string;
    value: BannerSectionItemFormValues;
  } | null>(null);

  const { isDirty: isFormDirty } = useFormState({ control: form.control });

  useEffect(() => {
    const isNewField = !initItemRef.current || initItemRef.current.fieldId !== fieldId;
    if (isNewField || !isFormDirty) {
      initItemRef.current = {
        fieldId,
        value: cloneBannerItem(form.getValues(`items.${index}`))
      };
    }
  }, [fieldId, index, isFormDirty, form]);

  const handleResetItem = () => {
    if (!initItemRef.current) return;

    const restoredValue = cloneBannerItem(initItemRef.current.value);

    form.resetField(`items.${index}`, {
      defaultValue: restoredValue
    });
  };

  const roleLabel =
    ROLE_OPTIONS_BY_TYPE[bannerSectionType]?.find(option => option.value === currentItem?.role)?.label ||
    currentItem?.role;

  const { dirtyFields } = useFormState({
    control: form.control,
    name: `items.${index}`
  });

  const itemDirtyObj = dirtyFields.items?.[index];

  const isItemDirty = hasDirtyField(itemDirtyObj);

  return (
    <Card
      withBorder
      padding={0}
      className='@container w-full min-w-0 overflow-hidden border-slate-200 bg-white text-slate-900 transition-all hover:border-teal-500/50 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF] dark:hover:border-mainColor/60'
    >
      <Group
        justify='space-between'
        align='center'
        wrap='wrap'
        gap='xs'
        px='md'
        py={10}
        className='border-b border-slate-200 bg-slate-50 dark:border-[#444444] dark:bg-[#333333]'
      >
        <Group gap='sm' wrap='nowrap' className='min-w-0 flex-1'>
          <Badge
            variant='filled'
            size='md'
            className={
              currentItem?.isActive
                ? 'shrink-0 bg-mainColor font-mono text-[#1e1e1e]'
                : 'shrink-0 bg-[#424242] font-mono text-[#9ca3af]'
            }
          >
            #{String(index + 1).padStart(2, '0')}
          </Badge>

          <Box className='min-w-0 flex-1'>
            <Group gap={6} wrap='nowrap' className='min-w-0'>
              <Text fw={650} size='sm' lineClamp={1} className='w-fit min-w-0 text-slate-900 dark:text-[#C9C9BF]'>
                {currentItem?.altText || `Ấn phẩm #${index + 1}`}
              </Text>

              <Badge
                size='sm'
                variant='dot'
                color={currentItem?.isActive ? 'teal' : 'gray'}
                className={
                  currentItem?.isActive
                    ? 'shrink-0 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-mainColor'
                    : 'shrink-0 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#9ca3af]'
                }
              >
                {currentItem?.isActive ? 'Hoạt động' : 'Tạm dừng'}
              </Badge>
            </Group>

            <Text size='xs' lineClamp={1} className='text-slate-500 dark:text-[#9ca3af]'>
              {roleLabel} • {currentItem?.id ? `Mã: ${currentItem.id}` : 'Tài nguyên mới'}
            </Text>
          </Box>
        </Group>

        <Group gap={2} wrap='wrap' justify='flex-end' className='shrink-0'>
          <Tooltip label='Đặt lại'>
            <ActionIcon disabled={!isItemDirty} onClick={handleResetItem}>
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>

          <Tooltip label={isCollapsed ? 'Mở chi tiết' : 'Thu gọn'}>
            <ActionIcon
              variant='subtle'
              onClick={() => onToggleCollapse(fieldId)}
              className='text-teal-700 hover:bg-teal-50 dark:text-mainColor dark:hover:bg-mainColor/15'
            >
              {isCollapsed ? <IconChevronDown size={17} /> : <IconChevronUp size={17} />}
            </ActionIcon>
          </Tooltip>

          <Divider orientation='vertical' mx={4} my={6} className='dark:border-[#444444]' />

          <Tooltip label='Chuyển lên'>
            <ActionIcon
              variant='subtle'
              disabled={index === 0}
              onClick={() => onMove(index, -1)}
              className='text-slate-600 hover:bg-slate-200/70 dark:text-[#9ca3af] dark:hover:bg-[#424242] dark:hover:text-[#C9C9BF]'
            >
              <IconArrowUp size={16} />
            </ActionIcon>
          </Tooltip>

          <Tooltip label='Chuyển xuống'>
            <ActionIcon
              variant='subtle'
              disabled={index === totalItems - 1}
              onClick={() => onMove(index, 1)}
              className='text-slate-600 hover:bg-slate-200/70 dark:text-[#9ca3af] dark:hover:bg-[#424242] dark:hover:text-[#C9C9BF]'
            >
              <IconArrowDown size={16} />
            </ActionIcon>
          </Tooltip>

          <Tooltip label='Nhân bản'>
            <ActionIcon
              variant='subtle'
              disabled={!canAddItem}
              onClick={() => onDuplicate(index)}
              className='text-slate-600 hover:bg-slate-200/70 dark:text-[#9ca3af] dark:hover:bg-[#424242] dark:hover:text-[#C9C9BF]'
            >
              <IconCopy size={16} />
            </ActionIcon>
          </Tooltip>

          <Tooltip label='Xóa ấn phẩm'>
            <ActionIcon
              variant='subtle'
              color='red'
              onClick={() => onRemove(index)}
              className='dark:text-rose-400 dark:hover:bg-rose-500/15'
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      <Box p='md' className='min-w-0'>
        {isCollapsed ? (
          <Group justify='space-between' align='center' wrap='wrap' gap='md'>
            <Group gap='sm' wrap='nowrap' className='min-w-0 flex-1'>
              <Image
                src={currentItem?.thumbnailFormValue?.url || 'https://placehold.co/120x80?text=Chua+co+anh'}
                alt={currentItem?.altText || ''}
                w={104}
                h={64}
                fit='cover'
                className='shrink-0 border border-slate-200 bg-slate-100 dark:border-[#444444] dark:bg-[#242424]'
              />

              <Box className='min-w-0 flex-1'>
                <Text size='sm' fw={600} lineClamp={1} className='text-slate-900 dark:text-[#C9C9BF]'>
                  {currentItem?.altText || `Ấn phẩm banner #${index + 1}`}
                </Text>

                <Group gap={6} mt={6} wrap='wrap'>
                  <Badge
                    size='xs'
                    variant='light'
                    className='bg-teal-50 text-teal-700 dark:bg-mainColor/15 dark:text-mainColor'
                  >
                    {roleLabel}
                  </Badge>

                  <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                    Thứ tự ưu tiên: {currentItem?.sortOrder ?? index}
                  </Text>
                </Group>
              </Box>
            </Group>

            <Button
              size='xs'
              variant='light'
              leftSection={<IconChevronDown size={14} />}
              onClick={() => onToggleCollapse(fieldId)}
              className='shrink-0 bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-mainColor/15 dark:text-mainColor dark:hover:bg-mainColor/25'
            >
              Chỉnh sửa
            </Button>
          </Group>
        ) : (
          <Stack gap='md' className='min-w-0'>
            <div className='grid min-w-0 grid-cols-1 gap-5 [@container(min-width:900px)]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]'>
              <Stack gap='xs' className='min-w-0'>
                <label htmlFor='image.urlFile' className='block cursor-pointer'>
                  <Controller
                    name={`items.${index}.thumbnailFormValue.url`}
                    control={form.control}
                    render={({ field }) => (
                      <Stack gap='xs' className='min-w-0'>
                        <FormLabel required>Hình ảnh ấn phẩm</FormLabel>

                        <Box className='min-w-0 overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-900/5 transition-colors hover:border-teal-500/60 dark:border-[#444444] dark:bg-[#242424] dark:hover:border-mainColor/60'>
                          {field.value ? (
                            <Image
                              src={field.value}
                              alt={currentItem?.altText || `Banner ${index + 1}`}
                              h={196}
                              fit='contain'
                              fallbackSrc='https://placehold.co/800x300?text=Khong+tai+duoc+anh'
                            />
                          ) : (
                            <Center h={196}>
                              <Stack align='center' gap={6}>
                                <IconPhoto size={34} className='text-slate-400 dark:text-[#9ca3af]' />

                                <Text size='xs' fw={600} className='text-slate-600 dark:text-[#C9C9BF]'>
                                  Chưa chọn hình ảnh
                                </Text>

                                <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                                  Nhấn để tải lên tệp PNG, JPG hoặc JPEG
                                </Text>
                              </Stack>
                            </Center>
                          )}
                        </Box>

                        <TextInput
                          size='sm'
                          label='Đường dẫn hình ảnh (tạm thời)'
                          placeholder='https://...'
                          value={field.value}
                          className='w-full min-w-0'
                          classNames={{
                            label: 'text-slate-700 dark:text-[#C9C9BF]',
                            input:
                              'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-mainColor'
                          }}
                          onChange={event => {
                            field.onChange(event.currentTarget.value);

                            form.setValue(
                              `items.${index}.thumbnailFormValue.id`,
                              event.currentTarget.value ? `demo_image_${index + 1}` : undefined
                            );
                          }}
                        />

                        <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                          Ghi chú: Thay ô nhập đường dẫn này bằng thư viện media của hệ thống khi tích hợp hoàn chỉnh.
                        </Text>
                      </Stack>
                    )}
                  />
                </label>

                <Controller
                  name={`items.${index}.thumbnailFormValue.urlFile`}
                  control={form.control}
                  rules={{
                    required: 'Vui lòng chọn tệp hình ảnh hoặc nhập đường dẫn',
                    validate: file =>
                      file instanceof File && ['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)
                        ? true
                        : 'Chỉ chấp nhận tệp định dạng PNG, JPEG hoặc JPG'
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <FileInput
                      id='image.urlFile'
                      value={field.value}
                      onChange={value => {
                        if (value) {
                          const currentUrl = form.getValues(`items.${index}.thumbnailFormValue.url`);

                          if (currentUrl && currentUrl.includes('res.cloudinary.com')) {
                            const currentSection = form.getValues(`items.${index}`);
                            const id = currentSection?.id;

                            id &&
                              imageDeleteRef.current.set(id, {
                                ...currentSection,
                                thumbnailUrl: '',
                                thumbnailAltText: '',
                                thumbnail: {
                                  ...currentSection.thumbnailFormValue,
                                  altText: '',
                                  publicId: currentSection?.thumbnailFormValue?.publicId ?? '',
                                  url: currentSection?.thumbnailFormValue?.url ?? '',
                                  status: StatusImageAction.DELETED
                                }
                              });
                          }

                          const url = URL.createObjectURL(value);

                          form.setValue(`items.${index}.thumbnailFormValue.url`, url);
                        } else {
                          const id = currentItem?.id;

                          if (id && imageDeleteRef.current.has(id)) {
                            imageDeleteRef.current.delete(id);
                          }
                        }

                        onFileChange(value);
                        field.onChange(value);
                      }}
                      disabled={isValidating}
                      clearable
                      className='hidden'
                      onBlur={field.onBlur}
                      error={error?.message}
                      accept='image/png,image/jpeg,image/jpg'
                    />
                  )}
                />
              </Stack>

              <Stack gap='md' className='min-w-0'>
                <Controller
                  name={`items.${index}.altText`}
                  control={form.control}
                  render={({ field }) => (
                    <TextInput
                      label='Văn bản thay thế (SEO / Alt text)'
                      placeholder='Mô tả ngắn gọn nội dung banner'
                      className='w-full min-w-0'
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-mainColor'
                      }}
                      {...field}
                    />
                  )}
                />

                <div className='grid min-w-0 grid-cols-1 gap-4 [@container(min-width:560px)]:grid-cols-2'>
                  <Controller
                    name={`items.${index}.role`}
                    control={form.control}
                    render={({ field }) => (
                      <Select
                        label='Vị trí hiển thị'
                        data={ROLE_OPTIONS_BY_TYPE[bannerSectionType]}
                        allowDeselect={false}
                        className='w-full min-w-0'
                        classNames={{
                          label: 'text-slate-700 dark:text-[#C9C9BF]',
                          input:
                            'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] focus:dark:border-mainColor',
                          dropdown: 'dark:border-[#444444] dark:bg-[#2E2E2E]',
                          option:
                            'dark:text-[#C9C9BF] dark:hover:bg-[#333333] dark:data-[checked]:bg-mainColor/15 dark:data-[checked]:text-mainColor'
                        }}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  <Controller
                    name={`items.${index}.sortOrder`}
                    control={form.control}
                    render={({ field }) => (
                      <NumberInput
                        label='Thứ tự ưu tiên'
                        min={0}
                        className='w-full min-w-0'
                        classNames={{
                          label: 'text-slate-700 dark:text-[#C9C9BF]',
                          input:
                            'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] focus:dark:border-mainColor'
                        }}
                        value={field.value}
                        onChange={value => field.onChange(typeof value === 'number' ? value : 0)}
                      />
                    )}
                  />
                </div>

                <Box className='min-w-0'>
                  <FormLabel>Trạng thái phân phối</FormLabel>

                  <Controller
                    name={`items.${index}.isActive`}
                    control={form.control}
                    render={({ field }) => (
                      <Paper
                        withBorder
                        p='sm'
                        className='border-slate-200 bg-slate-50/70 dark:border-[#444444] dark:bg-[#333333]'
                      >
                        <Switch
                          color='teal'
                          label='Kích hoạt hiển thị'
                          description='Cho phép ấn phẩm xuất hiện khi đến lịch chạy.'
                          checked={field.value}
                          onChange={event => field.onChange(event.currentTarget.checked)}
                          classNames={{
                            label: 'text-slate-900 dark:text-[#C9C9BF]',
                            description: 'text-slate-500 dark:text-[#9ca3af]'
                          }}
                        />
                      </Paper>
                    )}
                  />
                </Box>
              </Stack>
            </div>

            <Box className='min-w-0 rounded-md border border-slate-200 bg-slate-50/80 p-3.5 dark:border-[#444444] dark:bg-[#1e1e1e]'>
              <Group gap='xs' mb='sm' wrap='wrap'>
                <IconCalendar size={16} className='text-teal-600 dark:text-mainColor' />

                <Text size='sm' fw={650} className='text-slate-900 dark:text-[#C9C9BF]'>
                  Lịch phát sóng chiến dịch
                </Text>

                <Badge
                  variant='light'
                  size='xs'
                  className='bg-slate-200/70 text-slate-600 dark:bg-[#333333] dark:text-[#9ca3af]'
                >
                  Tùy chọn
                </Badge>
              </Group>

              <div className='grid min-w-0 grid-cols-1 gap-4 [@container(min-width:560px)]:grid-cols-2'>
                <Controller
                  name={`items.${index}.startsAt`}
                  control={form.control}
                  render={({ field }) => (
                    <DateTimePicker
                      label='Thời gian bắt đầu'
                      placeholder='Không giới hạn'
                      value={field.value}
                      onChange={field.onChange}
                      clearable
                      valueFormat='DD/MM/YYYY HH:mm'
                      leftSection={<IconCalendar size={16} />}
                      size='sm'
                      className='w-full min-w-0'
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-mainColor'
                      }}
                    />
                  )}
                />

                <Controller
                  name={`items.${index}.endsAt`}
                  control={form.control}
                  render={({ field }) => (
                    <DateTimePicker
                      label='Thời gian kết thúc'
                      placeholder='Không giới hạn'
                      value={field.value}
                      onChange={field.onChange}
                      clearable
                      valueFormat='DD/MM/YYYY HH:mm'
                      leftSection={<IconClock size={16} />}
                      size='sm'
                      className='w-full min-w-0'
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-mainColor'
                      }}
                    />
                  )}
                />
              </div>

              <Text size='xs' mt='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Để trống cả hai mốc thời gian nếu muốn banner hiển thị liên tục.
              </Text>
            </Box>
          </Stack>
        )}
      </Box>
    </Card>
  );
}
