import { Badge, Box, Flex, NumberInput, Paper, Switch, Text, Tooltip } from '@mantine/core';
import { Controller, useFormContext } from 'react-hook-form';
import { formatMinutesToTimeDisplay } from '~/lib/helpers/ui/minutes-to-timeOfDay';
import { OpeningHourSafe } from '~/server/modules/restaurant/opening-hours';

export const OpeningTabItems = ({ item, index }: { item: OpeningHourSafe; index: number }) => {
  const { control, watch } = useFormContext();

  const name = `openingHours.${index}`;
  const watchedOpeningHour = watch(name);

  const renderTimeInput = (fieldName: 'openTime' | 'closeTime', label: string) => (
    <Controller
      control={control}
      name={`${name}.${fieldName}`}
      render={({ field, fieldState }) => {
        const minutes = Number(field.value ?? 0);

        return (
          <Box className='w-32'>
            <NumberInput
              label={label}
              placeholder='480'
              min={0}
              max={1440}
              step={15}
              clampBehavior='strict'
              allowDecimal={false}
              allowNegative={false}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              error={fieldState.error?.message}
              rightSection={
                <Tooltip label='Đơn vị: phút tính từ 00:00'>
                  <Text size='xs' c='dimmed'>
                    phút
                  </Text>
                </Tooltip>
              }
            />

            <Text size='xs' c='blue' fw={600} mt={4} ta='center'>
              {field.value !== '' && field.value != null ? formatMinutesToTimeDisplay(minutes) : '--:--'}
            </Text>
          </Box>
        );
      }}
    />
  );

  return (
    <Paper
      component='div'
      withBorder
      key={item.id}
      className='flex items-center gap-4 bg-gray-100 p-4 dark:bg-dark-card'
      mih={100}
    >
      <Box className='w-24 shrink-0'>
        <Text fw={600} className='font-medium capitalize'>
          {item?.viNameDay}
        </Text>
      </Box>

      <Controller
        control={control}
        name={`${name}.viNameDay`}
        render={({ field }) => <input type='hidden' {...field} />}
      />

      <Controller
        control={control}
        name={`${name}.isClosed`}
        render={({ field, fieldState }) => (
          <Flex align='center' gap='sm' className='shrink-0'>
            <Switch
              checked={!field.value}
              onChange={event => field.onChange(!event.currentTarget.checked)}
              onBlur={field.onBlur}
              name={field.name}
              error={fieldState.error?.message}
            />

            <Text size='sm' fw={700}>
              {watchedOpeningHour?.isClosed ? 'Đóng cửa' : 'Mở cửa'}
            </Text>
          </Flex>
        )}
      />

      {!watchedOpeningHour?.isClosed && (
        <Box className='flex items-center gap-3'>
          {renderTimeInput('openTime', 'Mở cửa')}

          <Text size='sm' fw={700} mt={-15}>
            đến
          </Text>

          {renderTimeInput('closeTime', 'Đóng cửa')}
        </Box>
      )}

      <Box className='ml-auto shrink-0'>
        <Badge size='lg' color={watchedOpeningHour?.isClosed ? 'red' : 'blue'} variant='light'>
          {watchedOpeningHour?.isClosed
            ? 'Đã đóng cửa'
            : `${formatMinutesToTimeDisplay(watchedOpeningHour?.openTime ?? 0)} - ${formatMinutesToTimeDisplay(
                watchedOpeningHour?.closeTime ?? 0
              )}`}
        </Badge>
      </Box>
    </Paper>
  );
};
