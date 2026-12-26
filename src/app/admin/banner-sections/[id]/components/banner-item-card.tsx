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
  SimpleGrid,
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
import { useEffect, useRef } from 'react';
import { Controller, useFormContext, useFormState } from 'react-hook-form';
import {
  BannerSectionFormValues,
  BannerSectionItemFormValues,
  BannerSectionItemInput,
  SectionType,
  StatusImageAction
} from '~/shared';
import { cloneBannerItem, hasDirtyField } from '../../helper';
import { ROLE_OPTIONS_BY_TYPE } from '../constants';
import { FormLabel } from './shared';

interface BannerItemCardProps {
  index: number;
  fieldId: string;
  totalItems: number;
  sectionType: SectionType;
  currentItem?: BannerSectionItemFormValues;
  isCollapsed: boolean;
  canAddItem: boolean;
  isValidating: boolean;
  onToggleCollapse: (itemId: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDuplicate: (index: number) => void;
  onRemove: (index: number) => void;
  onFileChange: (value: File | null) => void;
  setImageDelete: React.Dispatch<React.SetStateAction<Map<string, BannerSectionItemInput>>>;
}

export function BannerItemCard({
  index,
  fieldId,
  totalItems,
  sectionType,
  currentItem,
  isCollapsed,
  canAddItem,
  isValidating,
  onToggleCollapse,
  onMove,
  onDuplicate,
  onRemove,
  onFileChange,
  setImageDelete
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
    ROLE_OPTIONS_BY_TYPE[sectionType]?.find(option => option.value === currentItem?.role)?.label || currentItem?.role;

  const { dirtyFields } = useFormState({
    control: form.control,
    name: `items.${index}`
  });

  const itemDirtyObj = dirtyFields.items?.[index];

  const isItemDirty = hasDirtyField(itemDirtyObj);

  const isThumbnailDirty = hasDirtyField(itemDirtyObj?.thumbnailFormValue);

  return (
    <Card
      withBorder
      padding={0}
      className='overflow-hidden border-slate-200 bg-white text-slate-900 transition-all hover:border-teal-500/50 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF] dark:hover:border-[#00BFA6]/60'
    >
      <Group
        justify='space-between'
        wrap='nowrap'
        px='md'
        py={10}
        className='border-b border-slate-200 bg-slate-50 dark:border-[#444444] dark:bg-[#333333]'
      >
        <Group gap='sm' wrap='nowrap' style={{ minWidth: 0 }}>
          <Badge
            variant='filled'
            size='md'
            className={
              currentItem?.isActive
                ? 'shrink-0 bg-[#00BFA6] font-mono text-[#1e1e1e]'
                : 'shrink-0 bg-[#424242] font-mono text-[#9ca3af]'
            }
          >
            #{String(index + 1).padStart(2, '0')}
          </Badge>

          <Box style={{ minWidth: 0 }}>
            <Group gap={6} wrap='nowrap'>
              <Text fw={650} size='sm' lineClamp={1} className='text-slate-900 dark:text-[#C9C9BF]'>
                {currentItem?.altText || `Ấn phẩm #${index + 1}`}
              </Text>
              <Badge
                size='xs'
                variant='dot'
                color={currentItem?.isActive ? 'teal' : 'gray'}
                className={
                  currentItem?.isActive
                    ? 'shrink-0 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#00BFA6]'
                    : 'shrink-0 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#9ca3af]'
                }
              >
                {currentItem?.isActive ? 'Đang chạy' : 'Tạm dừng'}
              </Badge>
            </Group>

            <Text size='xs' lineClamp={1} className='text-slate-500 dark:text-[#9ca3af]'>
              {roleLabel} • {currentItem?.id ? `Mã: ${currentItem.id}` : 'Tài nguyên mới'}
            </Text>
          </Box>
        </Group>

        <Group gap={2} wrap='nowrap'>
          <Tooltip label='Đặt lại'>
            <ActionIcon variant='subtle' disabled={!isItemDirty} onClick={handleResetItem}>
              <IconRefresh size={16} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={isCollapsed ? 'Mở chi tiết' : 'Thu gọn'}>
            <ActionIcon
              variant='subtle'
              onClick={() => onToggleCollapse(fieldId)}
              className='text-teal-700 hover:bg-teal-50 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/15'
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

      <Box p='md'>
        {isCollapsed ? (
          <Group justify='space-between' wrap='nowrap' gap='md'>
            <Group gap='sm' wrap='nowrap' style={{ minWidth: 0, flex: 1 }}>
              <Image
                src={currentItem?.thumbnailFormValue?.url || 'https://placehold.co/120x80?text=Chua+co+anh'}
                alt={currentItem?.altText || ''}
                w={104}
                h={64}
                fit='cover'
                className='shrink-0 border border-slate-200 bg-slate-100 dark:border-[#444444] dark:bg-[#242424]'
              />

              <Box style={{ minWidth: 0, flex: 1 }}>
                <Text size='sm' fw={600} lineClamp={1} className='text-slate-900 dark:text-[#C9C9BF]'>
                  {currentItem?.altText || `Ấn phẩm banner #${index + 1}`}
                </Text>

                <Group gap={6} mt={6}>
                  <Badge
                    size='xs'
                    variant='light'
                    className='bg-teal-50 text-teal-700 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'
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
              className='bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/25'
            >
              Chỉnh sửa
            </Button>
          </Group>
        ) : (
          <Stack gap='md'>
            <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]'>
              <Stack gap='xs'>
                <label htmlFor='image.urlFile' className='block cursor-pointer'>
                  <Controller
                    name={`items.${index}.thumbnailFormValue.url`}
                    control={form.control}
                    render={({ field }) => (
                      <Stack gap='xs'>
                        <FormLabel required>Hình ảnh ấn phẩm</FormLabel>

                        <Box className='overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-900/5 transition-colors hover:border-teal-500/60 dark:border-[#444444] dark:bg-[#242424] dark:hover:border-[#00BFA6]/60'>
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
                          classNames={{
                            label: 'text-slate-700 dark:text-[#C9C9BF]',
                            input:
                              'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]'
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
                              setImageDelete(prev =>
                                prev.set(id, {
                                  ...currentSection,
                                  thumbnail: {
                                    ...currentSection.thumbnailFormValue,
                                    altText: '',
                                    publicId: currentSection?.thumbnailFormValue?.publicId ?? '',
                                    url: currentSection?.thumbnailFormValue?.url ?? '',
                                    status: StatusImageAction.DELETED
                                  }
                                })
                              );
                          }

                          const url = URL.createObjectURL(value);
                          form.setValue(`items.${index}.thumbnailFormValue.url`, url);
                        } else {
                          const id = currentItem?.id;
                          id &&
                            setImageDelete(prev => {
                              if (prev.has(id)) prev.delete(id);
                              return prev;
                            });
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

              <Stack gap='md'>
                <Controller
                  name={`items.${index}.altText`}
                  control={form.control}
                  render={({ field }) => (
                    <TextInput
                      label='Văn bản thay thế (SEO / Alt text)'
                      placeholder='Mô tả ngắn gọn nội dung banner'
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]'
                      }}
                      {...field}
                    />
                  )}
                />

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='md'>
                  <Controller
                    name={`items.${index}.role`}
                    control={form.control}
                    render={({ field }) => (
                      <Select
                        label='Vị trí hiển thị'
                        data={ROLE_OPTIONS_BY_TYPE[sectionType]}
                        allowDeselect={false}
                        classNames={{
                          label: 'text-slate-700 dark:text-[#C9C9BF]',
                          input:
                            'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] focus:dark:border-[#00BFA6]',
                          dropdown: 'dark:border-[#444444] dark:bg-[#2E2E2E]',
                          option:
                            'dark:text-[#C9C9BF] dark:hover:bg-[#333333] dark:data-[checked]:bg-[#00BFA6]/15 dark:data-[checked]:text-[#00BFA6]'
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
                        classNames={{
                          label: 'text-slate-700 dark:text-[#C9C9BF]',
                          input:
                            'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] focus:dark:border-[#00BFA6]'
                        }}
                        value={field.value}
                        onChange={value => field.onChange(typeof value === 'number' ? value : 0)}
                      />
                    )}
                  />
                </SimpleGrid>

                <Box>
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
                            description: 'text-slate-500 dark:text-[#9ca3af]',
                            track:
                              'dark:border-[#444444] dark:bg-[#424242] dark:data-[checked]:border-[#00BFA6] dark:data-[checked]:bg-[#00BFA6]'
                          }}
                        />
                      </Paper>
                    )}
                  />
                </Box>
              </Stack>
            </div>

            <Box className='rounded-md border border-slate-200 bg-slate-50/80 p-3.5 dark:border-[#444444] dark:bg-[#1e1e1e]'>
              <Group gap='xs' mb='sm'>
                <IconCalendar size={16} className='text-teal-600 dark:text-[#00BFA6]' />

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

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='md'>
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
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]'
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
                      classNames={{
                        label: 'text-slate-700 dark:text-[#C9C9BF]',
                        input:
                          'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]'
                      }}
                    />
                  )}
                />
              </SimpleGrid>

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
