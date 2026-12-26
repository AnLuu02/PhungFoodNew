'use client';

import { Box, Group, Text, ThemeIcon } from '@mantine/core';

export function SectionHeading({
  icon,
  title,
  description
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <Group gap='sm' align='center' wrap='nowrap'>
      <ThemeIcon
        variant='light'
        size={38}
        className='shrink-0 border border-teal-200/70 bg-teal-50/80 text-teal-700 dark:border-[#00BFA6]/35 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'
      >
        {icon}
      </ThemeIcon>

      <Box style={{ flex: 1, minWidth: 0 }}>
        <Text fw={700} size='sm' lh={1.3} className='tracking-tight text-slate-900 dark:text-[#C9C9BF]'>
          {title}
        </Text>

        {description && (
          <Text size='xs' mt={2} lh={1.4} className='text-slate-500 dark:text-[#9ca3af]'>
            {description}
          </Text>
        )}
      </Box>
    </Group>
  );
}

export function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <Text
      size='xs'
      fw={650}
      tt='uppercase'
      mb={6}
      style={{ letterSpacing: '0.04em' }}
      className='text-slate-600 dark:text-[#9ca3af]'
    >
      {children}
      {required && (
        <Text span ml={4} className='text-rose-600 dark:text-rose-400'>
          *
        </Text>
      )}
    </Text>
  );
}
