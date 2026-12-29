import { SimpleGrid, Stack, Text } from '@mantine/core';
import { NumberField, SelectField } from '../settings.fields';

export default function SingleBannerSettings() {
  return (
    <Stack gap='md'>
      <Text fw={600} size='sm'>
        Cấu hình banner đơn
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <SelectField
          name='settings.aspectRatio'
          label='Tỷ lệ ảnh'
          placeholder='Tỷ lệ ảnh (ví dụ: 16/5)'
          data={[
            { value: '16/5', label: '16:5 - Banner ngang' },
            { value: '16/9', label: '16:9 - Widescreen' },
            { value: '4/3', label: '4:3 - Landscape' },
            { value: '1/1', label: '1:1 - Square' },
            { value: '3/4', label: '3:4 - Portrait' }
          ]}
        />

        <SelectField
          name='settings.objectFit'
          label='Cách hiển thị ảnh'
          data={[
            { value: 'cover', label: 'Cover - Lấp đầy' },
            { value: 'contain', label: 'Contain - Hiển thị toàn bộ' }
          ]}
        />

        <NumberField name='settings.borderRadius' label='Bo góc' min={0} max={100} suffix='px' />

        <SelectField
          name='settings.container'
          label='Chiều rộng khu vực'
          data={[
            { value: 'contained', label: 'Contained - Theo container' },
            { value: 'full', label: 'Full - Toàn màn hình' }
          ]}
        />
      </SimpleGrid>
    </Stack>
  );
}
