import { SimpleGrid, Stack, Text } from '@mantine/core';
import { NumberField, SelectField, SwitchField } from '../settings.fields';

export default function MixSettings() {
  return (
    <Stack gap='lg'>
      <Stack gap='xs'>
        <Text fw={600} size='sm'>
          Bố cục tổng thể
        </Text>

        <SelectField
          name='settings.layout'
          label='Kiểu bố trí'
          data={[
            {
              value: 'PRIMARY_LEFT_SECONDARY_RIGHT',
              label: 'Carousel bên trái - Banner phụ bên phải'
            },
            {
              value: 'PRIMARY_RIGHT_SECONDARY_LEFT',
              label: 'Banner phụ bên trái - Carousel bên phải'
            }
          ]}
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <NumberField name='settings.gap' label='Khoảng cách giữa banner' min={0} max={48} suffix='px' />

          <NumberField name='settings.borderRadius' label='Bo góc' min={0} max={100} suffix='px' />
        </SimpleGrid>
      </Stack>

      <Stack gap='xs'>
        <Text fw={600} size='sm'>
          Carousel chính
        </Text>

        <SwitchField name='settings.slide.autoplay' label='Tự động chuyển slide' />

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <NumberField
            name='settings.slide.autoplayDelay'
            label='Thời gian chuyển slide'
            min={1000}
            max={30000}
            step={500}
            suffix='ms'
          />

          <SelectField
            name='settings.slide.aspectRatio'
            label='Tỷ lệ ảnh'
            data={[
              { value: '16/5', label: '16:5' },
              { value: '16/9', label: '16:9' },
              { value: '4/3', label: '4:3' }
            ]}
          />
        </SimpleGrid>
      </Stack>

      <Stack gap='xs'>
        <Text fw={600} size='sm'>
          Banner phụ
        </Text>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <NumberField name='settings.side.count' label='Số banner phụ' min={1} max={4} />

          <SelectField
            name='settings.side.aspectRatio'
            label='Tỷ lệ ảnh phụ'
            data={[
              { value: '16/9', label: '16:9' },
              { value: '4/3', label: '4:3' },
              { value: '1/1', label: '1:1' }
            ]}
          />
        </SimpleGrid>
      </Stack>
    </Stack>
  );
}
