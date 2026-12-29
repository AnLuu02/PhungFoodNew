import { SimpleGrid, Stack, Text } from '@mantine/core';
import { ColorField, NumberField, SelectField, SwitchField } from '../settings.fields';

export default function HeroSplitSettings() {
  return (
    <Stack gap='md'>
      <Text fw={600} size='sm'>
        Cấu hình Hero Split
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <SelectField
          name='settings.imagePosition'
          label='Vị trí ảnh'
          data={[
            { value: 'left', label: 'Bên trái' },
            { value: 'right', label: 'Bên phải' }
          ]}
        />

        <SelectField
          name='settings.contentPosition'
          label='Vị trí nội dung'
          data={[
            { value: 'left', label: 'Bên trái' },
            { value: 'right', label: 'Bên phải' }
          ]}
        />

        <NumberField
          name='settings.contentWidth'
          label='Chiều rộng nội dung'
          description='Tính theo phần trăm.'
          min={25}
          max={70}
          suffix='%'
        />

        <NumberField name='settings.minHeight' label='Chiều cao tối thiểu' min={250} max={900} suffix='px' />

        <NumberField name='settings.borderRadius' label='Bo góc' min={0} max={100} suffix='px' />
      </SimpleGrid>

      <ColorField name='settings.background' label='Màu nền' description='Màu nền của vùng nội dung Hero.' />

      <SwitchField name='settings.overlay' label='Bật lớp phủ ảnh' description='Áp dụng overlay khi render ảnh.' />
    </Stack>
  );
}
