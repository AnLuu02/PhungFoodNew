import { SimpleGrid, Stack, Text } from '@mantine/core';
import { NumberField, SelectField } from '../settings.fields';

export default function GridSettings() {
  return (
    <Stack gap='md'>
      <Text fw={600} size='sm'>
        Cấu hình Grid
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <NumberField name='settings.columns.desktop' label='Số cột Desktop' min={1} max={6} />

        <NumberField name='settings.columns.tablet' label='Số cột Tablet' min={1} max={4} />

        <NumberField name='settings.columns.mobile' label='Số cột Mobile' min={1} max={2} />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <NumberField name='settings.gap' label='Khoảng cách giữa banner' min={0} max={48} suffix='px' />

        <SelectField
          name='settings.aspectRatio'
          label='Tỷ lệ ảnh'
          data={[
            { value: '16/9', label: '16:9' },
            { value: '4/3', label: '4:3' },
            { value: '1/1', label: '1:1' },
            { value: '3/4', label: '3:4' }
          ]}
        />

        <SelectField
          name='settings.objectFit'
          label='Cách hiển thị ảnh'
          data={[
            { value: 'cover', label: 'Cover' },
            { value: 'contain', label: 'Contain' }
          ]}
        />

        <NumberField name='settings.borderRadius' label='Bo góc' min={0} max={100} suffix='px' />
      </SimpleGrid>
    </Stack>
  );
}
