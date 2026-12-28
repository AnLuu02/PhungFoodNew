'use client';

import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Switch,
  Text
} from '@mantine/core';
import { IconDeviceFloppy, IconInfoCircle, IconLayoutGrid } from '@tabler/icons-react';
import { Controller, FieldArrayWithId, useFormContext, useWatch } from 'react-hook-form';
import { BannerSectionFormValues, BannerSectionItemFormValues, SectionType } from '~/shared';
import { MixGroups } from '../../banner-section.types';
import { SECTION_TYPES } from '../constants';

interface SidebarPanelProps {
  fields: FieldArrayWithId<BannerSectionFormValues, 'items', 'id'>[];
  watchedItems: BannerSectionItemFormValues[];
  sectionType: SectionType;
  isActive: boolean;
  activeCount: number;
  mixGroups: MixGroups;
  onSave: () => void;
}

export function SidebarPanel({
  fields,
  watchedItems,
  sectionType,
  isActive,
  activeCount,
  mixGroups,
  onSave
}: SidebarPanelProps) {
  const form = useFormContext<BannerSectionFormValues>();
  const code = useWatch({ control: form.control, name: 'code' });
  const sectionTypeLabel = SECTION_TYPES.find(t => t.value === sectionType)?.label || sectionType;

  const left = [...mixGroups.leftTop, ...mixGroups.leftBottom];
  const right = [...mixGroups.rightTop, ...mixGroups.rightBottom];

  return (
    <Stack gap='md' className='xl:sticky xl:top-20'>
      <Paper
        withBorder
        p='md'
        className='border-slate-200 bg-white text-slate-900 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF]'
      >
        <Stack gap='md'>
          <Text fw={700} size='sm' className='text-inherit'>
            Trạng thái xuất bản
          </Text>

          <Divider className='border-slate-100 dark:border-[#424242]' />

          <Controller
            name='isActive'
            control={form.control}
            render={({ field }) => (
              <Switch
                color='teal'
                label='Hiển thị toàn bộ khu vực'
                description='Bật hoặc tạm dừng cả nhóm banner.'
                checked={field.value}
                onChange={event => field.onChange(event.currentTarget.checked)}
              />
            )}
          />

          <SimpleGrid cols={3} spacing='xs'>
            <Box className='rounded-sm border border-slate-100 bg-slate-50 p-2 text-center dark:border-[#444444] dark:bg-[#333333]'>
              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Phát sóng
              </Text>
              <Badge
                color={isActive ? 'teal' : 'gray'}
                size='xs'
                radius='sm'
                mt={4}
                className={
                  isActive ? 'dark:bg-mainColor/15 dark:text-mainColor' : 'dark:bg-[#424242]/60 dark:text-[#9ca3af]'
                }
              >
                {isActive ? 'Bật' : 'Tắt'}
              </Badge>
            </Box>

            <Box className='rounded-sm border border-slate-100 bg-slate-50 p-2 text-center dark:border-[#444444] dark:bg-[#333333]'>
              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Tổng số
              </Text>
              <Text size='sm' fw={700} mt={2} className='text-slate-900 dark:text-[#C9C9BF]'>
                {fields.length}
              </Text>
            </Box>

            <Box className='rounded-sm border border-slate-100 bg-slate-50 p-2 text-center dark:border-[#444444] dark:bg-[#333333]'>
              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Hoạt động
              </Text>
              <Text size='sm' fw={700} mt={2} className='text-teal-600 dark:text-mainColor'>
                {activeCount}
              </Text>
            </Box>
          </SimpleGrid>
        </Stack>
      </Paper>

      <Paper
        withBorder
        p='md'
        className='border-slate-200 bg-white text-slate-900 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF]'
      >
        <Stack gap='md'>
          <Group gap='xs'>
            <IconLayoutGrid size={18} className='text-mainColor' />

            <Text fw={700} size='sm' className='text-inherit'>
              Bản xem trước bố cục
            </Text>
          </Group>

          <Divider className='border-slate-100 dark:border-[#424242]' />

          <Group justify='space-between' align='flex-start'>
            <Box style={{ minWidth: 0 }}>
              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Mã định danh
              </Text>

              <Text size='xs' fw={650} mt={3} className='break-all font-mono text-slate-900 dark:text-[#C9C9BF]'>
                {code || '—'}
              </Text>
            </Box>

            <Badge
              variant='light'
              size='sm'
              className='bg-teal-50 text-teal-700 dark:bg-mainColor/15 dark:text-mainColor'
            >
              {sectionTypeLabel}
            </Badge>
          </Group>

          <Divider className='border-slate-100 dark:border-[#424242]' />

          <Box>
            <Text size='xs' fw={600} mb={8} className='text-slate-500 dark:text-[#9ca3af]'>
              Xem trước nhanh
            </Text>

            {watchedItems.length === 0 ? (
              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Chưa có ấn phẩm nào để xem trước.
              </Text>
            ) : sectionType === SectionType.MIX ? (
              <div
                className={`grid gap-1.5 rounded-sm border border-slate-200 bg-slate-100 p-1.5 dark:border-[#444444] dark:bg-[#242424] ${
                  left.length > 0 && right.length > 0
                    ? 'grid-cols-[0.7fr_1.4fr_0.7fr]'
                    : left.length > 0
                      ? 'grid-cols-[0.7fr_1.4fr]'
                      : right.length > 0
                        ? 'grid-cols-[1.4fr_0.7fr]'
                        : 'grid-cols-1'
                } `}
              >
                {/* Left */}
                {left.length > 0 && (
                  <Stack gap={6} className='min-w-0'>
                    {left.map(index => (
                      <Image
                        key={fields[index]?.id}
                        src={watchedItems[index]?.thumbnailFormValue?.url || 'https://placehold.co/150x90?text=Banner'}
                        h={43}
                        radius='xs'
                        fit='cover'
                        className='dark:ring-1 dark:ring-[#444444]'
                      />
                    ))}
                  </Stack>
                )}

                {/* Carousel */}
                <Stack gap={6} className='min-w-0'>
                  {mixGroups.carousel.length > 0 ? (
                    mixGroups.carousel.map(index => (
                      <Image
                        key={fields[index]?.id}
                        src={watchedItems[index]?.thumbnailFormValue?.url || 'https://placehold.co/300x180?text=Slide'}
                        h={92}
                        radius='xs'
                        fit='cover'
                        className='dark:ring-1 dark:ring-[#444444]'
                      />
                    ))
                  ) : (
                    <Image
                      src='https://placehold.co/300x180?text=Trong'
                      h={92}
                      radius='xs'
                      fit='cover'
                      className='dark:ring-1 dark:ring-[#444444]'
                    />
                  )}
                </Stack>

                {/* Right */}
                {right.length > 0 && (
                  <Stack gap={6} className='min-w-0'>
                    {right.map(index => (
                      <Image
                        key={fields[index]?.id}
                        src={watchedItems[index]?.thumbnailFormValue?.url || 'https://placehold.co/150x90?text=Banner'}
                        h={43}
                        radius='xs'
                        fit='cover'
                        className='dark:ring-1 dark:ring-[#444444]'
                      />
                    ))}
                  </Stack>
                )}
              </div>
            ) : (
              <Stack gap={6}>
                {watchedItems.map((item, index) => (
                  <Group
                    key={item.id || index}
                    gap='xs'
                    wrap='nowrap'
                    p={6}
                    className='rounded-sm border border-slate-100 bg-slate-50/80 dark:border-[#444444] dark:bg-[#333333]'
                  >
                    <Image
                      src={item.thumbnailFormValue?.url || 'https://placehold.co/80x60?text=No+Image'}
                      alt=''
                      w={56}
                      h={38}
                      radius='xs'
                      fit='cover'
                      className='shrink-0 dark:ring-1 dark:ring-[#424242]'
                    />

                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text size='xs' fw={600} lineClamp={1} className='text-slate-900 dark:text-[#C9C9BF]'>
                        {item.altText || `Ấn phẩm ${index + 1}`}
                      </Text>

                      <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                        Thứ tự: {index}
                      </Text>
                    </Box>

                    <Badge
                      size='sm'
                      variant='dot'
                      color={item.isActive ? 'teal' : 'gray'}
                      className={
                        item.isActive
                          ? 'dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-mainColor'
                          : 'dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#9ca3af]'
                      }
                    >
                      {item.isActive ? 'Bật' : 'Tắt'}
                    </Badge>
                  </Group>
                ))}
              </Stack>
            )}
          </Box>
        </Stack>
      </Paper>

      <Alert
        variant='light'
        icon={<IconInfoCircle size={17} className='text-mainColor' />}
        className='border border-teal-200/70 bg-teal-50/70 text-slate-800 dark:border-mainColor/35 dark:bg-[#242424] dark:text-[#C9C9BF]'
      >
        <Text size='xs' fw={650} mb={4} className='text-mainColor'>
          Lưu ý vận hành
        </Text>

        <Text size='xs' lh={1.45} className='text-slate-700 dark:text-[#9ca3af]'>
          Cả trạng thái khu vực và từng ấn phẩm đều cần được bật để banner hiển thị. Lịch phát sóng được kiểm tra riêng
          cho từng ấn phẩm.
        </Text>
      </Alert>

      <Button
        hiddenFrom='xl'
        fullWidth
        leftSection={<IconDeviceFloppy size={17} />}
        onClick={onSave}
        disabled={!form.formState.isDirty}
      >
        Lưu thay đổi
      </Button>
    </Stack>
  );
}
