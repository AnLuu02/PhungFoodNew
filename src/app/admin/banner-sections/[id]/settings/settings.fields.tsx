'use client';

import { ColorInput, NumberInput, Select, Switch } from '@mantine/core';
import { Controller, useFormContext } from 'react-hook-form';

type FieldProps = {
  name: string;
  label: string;
  description?: string;
  placeholder?: string;
};

type NumberFieldProps = FieldProps & {
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
};

type SelectFieldProps = FieldProps & {
  data: { value: string; label: string }[];
};

export function NumberField({ name, label, description, placeholder, min, max, step = 1, suffix }: NumberFieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <NumberInput
          label={label}
          description={description}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          suffix={suffix}
          error={fieldState.error?.message}
          allowDecimal={false}
          className='w-full'
        />
      )}
    />
  );
}

export function SelectField({ name, label, description, placeholder, data }: SelectFieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Select
          label={label}
          description={description}
          data={data}
          value={field.value ?? null}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          placeholder={placeholder}
          allowDeselect={false}
          className='w-full'
        />
      )}
    />
  );
}

export function SwitchField({ name, label, description, placeholder }: FieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Switch
          label={label}
          description={description}
          checked={Boolean(field.value)}
          placeholder={placeholder}
          onChange={event => field.onChange(event.currentTarget.checked)}
          onBlur={field.onBlur}
        />
      )}
    />
  );
}

export function ColorField({ name, label, description, placeholder }: FieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <ColorInput
          label={label}
          description={description}
          value={field.value ?? '#F5F1E8'}
          onChange={field.onChange}
          onBlur={field.onBlur}
          placeholder={placeholder}
          error={fieldState.error?.message}
          format='hex'
          className='w-full'
        />
      )}
    />
  );
}
