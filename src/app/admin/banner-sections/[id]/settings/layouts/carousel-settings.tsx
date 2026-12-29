import { SimpleGrid, Stack, Text } from '@mantine/core';
import { NumberField, SelectField, SwitchField } from '../settings.fields';

export default function CarouselSettings() {
  return (
    <Stack gap='md'>
      <Text fw={600} size='sm'>
        Cấu hình carousel
      </Text>

      <SwitchField
        name='settings.autoplay'
        label='Tự động chuyển slide'
        description='Tự động chuyển sang banner tiếp theo.'
      />

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <NumberField
          name='settings.autoplayDelay'
          label='Thời gian chuyển slide'
          description='Thời gian giữa hai lần chuyển.'
          min={1000}
          max={30000}
          step={500}
          suffix='ms'
        />

        <SelectField
          name='settings.aspectRatio'
          label='Tỷ lệ ảnh'
          data={[
            { value: '16/5', label: '16:5 - Banner ngang' },
            { value: '16/9', label: '16:9' },
            { value: '4/3', label: '4:3' },
            { value: '1/1', label: '1:1' }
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

      <SwitchField name='settings.showArrows' label='Hiển thị nút điều hướng' />

      <SwitchField name='settings.showDots' label='Hiển thị pagination' />

      <SwitchField
        name='settings.loop'
        label='Lặp lại slide'
        description='Quay về slide đầu tiên khi đến slide cuối.'
      />
    </Stack>
  );
}
