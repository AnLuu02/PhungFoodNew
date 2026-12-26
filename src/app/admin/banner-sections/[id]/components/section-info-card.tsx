'use client';

import { Box, Divider, Paper, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { IconSettings } from '@tabler/icons-react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { BannerSectionFormValues } from '~/shared';
import { SECTION_TYPES } from '../constants';
import { SectionHeading } from './shared';

interface SectionInfoCardProps {
  restaurant?: { id?: string } | null;
  onChanged: () => void;
}

export function SectionInfoCard({ restaurant, onChanged }: SectionInfoCardProps) {
  const form = useFormContext<BannerSectionFormValues>();
  const sectionType = useWatch({ control: form.control, name: 'type' });

  return (
    <Paper
      withBorder
      p={{ base: 'md', sm: 'lg' }}
      className='border-slate-200 bg-white text-slate-900 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF]'
    >
      <Stack gap='md'>
        <SectionHeading
          icon={<IconSettings size={19} />}
          title='Cấu hình vị trí hiển thị'
          description='Thiết lập tên chiến dịch, mã định danh và kiểu bố cục hiển thị.'
        />

        <Divider className='border-slate-100 dark:border-[#424242]' />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='md'>
          <Box>
            <Controller
              name='title'
              control={form.control}
              rules={{
                required: 'Vui lòng nhập tên khu vực banner'
              }}
              render={({ field, fieldState }) => (
                <TextInput
                  label='Tên khu vực / Chiến dịch'
                  placeholder='Ví dụ: Ưu đãi trang chủ tháng 12'
                  withAsterisk
                  classNames={{
                    label: 'text-slate-700 dark:text-[#C9C9BF]',
                    input:
                      'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]',
                    error: 'dark:text-rose-400'
                  }}
                  {...field}
                  error={fieldState.error?.message}
                />
              )}
            />
          </Box>

          <Box>
            <Controller
              name='code'
              control={form.control}
              rules={{
                required: 'Mã định danh không được để trống',
                pattern: {
                  value: /^[A-Z0-9_-]+$/,
                  message: 'Chỉ cho phép chữ in hoa A-Z, số 0-9, dấu _ và -'
                }
              }}
              render={({ field, fieldState }) => (
                <TextInput
                  label='Mã định danh (Code)'
                  placeholder='HOME_FEATURED_BANNERS'
                  withAsterisk
                  classNames={{
                    label: 'text-slate-700 dark:text-[#C9C9BF]',
                    input:
                      'font-mono font-semibold tracking-[0.02em] dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]',
                    error: 'dark:text-rose-400'
                  }}
                  {...field}
                  onChange={event => {
                    field.onChange(event.currentTarget.value.toUpperCase());
                  }}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Text size='xs' mt={5} className='text-slate-500 dark:text-[#9ca3af]'>
              Mã duy nhất dùng để gắn vị trí banner trên giao diện.
            </Text>
          </Box>

          <Box>
            <Controller
              name='type'
              control={form.control}
              render={({ field }) => (
                <Select
                  label='Kiểu bố cục hiển thị'
                  data={SECTION_TYPES.map(item => ({
                    value: item.value,
                    label: item.label
                  }))}
                  allowDeselect={false}
                  classNames={{
                    label: 'text-slate-700 dark:text-[#C9C9BF]',
                    input: 'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] focus:dark:border-[#00BFA6]',
                    dropdown: 'dark:border-[#444444] dark:bg-[#2E2E2E]',
                    option:
                      'dark:text-[#C9C9BF] dark:hover:bg-[#333333] dark:data-[checked]:bg-[#00BFA6]/15 dark:data-[checked]:text-[#00BFA6]'
                  }}
                  value={field.value}
                  onChange={value => {
                    field.onChange(value);

                    if (value === 'SINGLE_BANNER') {
                      const current = form.getValues('items');

                      if (current[0]) {
                        form.setValue('items', [current[0]]);
                      }
                    }

                    onChanged();
                  }}
                />
              )}
            />

            <Text size='xs' mt={5} className='text-slate-500 dark:text-[#9ca3af]'>
              {SECTION_TYPES.find(item => item.value === sectionType)?.description}
            </Text>
          </Box>

          <Box>
            <Controller
              name='restaurantId'
              control={form.control}
              render={({ field, fieldState: { error } }) => (
                <Select
                  label='Phạm vi áp dụng'
                  placeholder='Chọn chi nhánh / nhà hàng'
                  data={[
                    ...(restaurant?.id
                      ? [
                          {
                            label: 'Nhà hàng chính',
                            value: restaurant?.id
                          }
                        ]
                      : [])
                  ]}
                  searchable
                  clearable
                  classNames={{
                    label: 'text-slate-700 dark:text-[#C9C9BF]',
                    input:
                      'dark:border-[#444444] dark:bg-[#242424] dark:text-[#C9C9BF] dark:placeholder:text-[#9ca3af]/60 focus:dark:border-[#00BFA6]',
                    dropdown: 'dark:border-[#444444] dark:bg-[#2E2E2E]',
                    option:
                      'dark:text-[#C9C9BF] dark:hover:bg-[#333333] dark:data-[checked]:bg-[#00BFA6]/15 dark:data-[checked]:text-[#00BFA6]',
                    error: 'dark:text-rose-400'
                  }}
                  value={field.value || ''}
                  onChange={value => field.onChange(value || null)}
                  error={error?.message}
                />
              )}
            />

            <Text size='xs' mt={5} className='text-slate-500 dark:text-[#9ca3af]'>
              Để trống nếu chiến dịch áp dụng trên toàn hệ thống.
            </Text>
          </Box>
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}
