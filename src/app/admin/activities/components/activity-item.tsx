'use client';

import { ActionIcon, Badge, Box, Checkbox, Group, Text } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';

import dayjs from 'dayjs';
import { useState } from 'react';
import { DiffChange } from '~/app/admin/activities/components/diff-change';
import { getActionDetails } from '~/lib/helpers/ui/get-theme-activity';
import { formatTimeAgo } from '~/lib/utils/format';
import { renderShortId } from '~/lib/utils/render-short-id';
import { ActivityLogSafe, AuditLogPayload } from '~/shared';

type ActivityItemProps = {
  log: ActivityLogSafe;
  checked?: boolean;
  onCheckboxChange?: (id: string, checked: boolean) => void;
};

export const ActivityItem = ({ log, checked, onCheckboxChange }: ActivityItemProps) => {
  const [expanded, setExpanded] = useState(false);
  const actionDetail = getActionDetails(log);
  const metadata = log.metadata as unknown as AuditLogPayload;

  return (
    <Box
      className='transition-colors hover:bg-gray-50 dark:hover:bg-dark-background'
      style={{
        borderLeft: `4px solid var(--mantine-color-${actionDetail.color}-5)`,
        paddingTop: 'var(--mantine-spacing-md)',
        paddingBottom: 'var(--mantine-spacing-md)',
        paddingLeft: 'var(--mantine-spacing-md)'
      }}
    >
      <Group align='flex-start' wrap='nowrap' gap='md'>
        <Box pt={4}>
          <Checkbox
            size='xs'
            checked={checked}
            onChange={event => onCheckboxChange?.(log.id, event.currentTarget.checked)}
            styles={{ input: { cursor: 'pointer' } }}
          />
        </Box>

        <Box className='flex-1'>
          <Group justify='space-between' align='flex-start' wrap='nowrap'>
            <Box className='flex-1'>
              <Group gap='sm' mb={6}>
                <Text size='lg'>{actionDetail.icon}</Text>
                <Badge color={actionDetail.color} variant='light'>
                  {log.action}
                </Badge>
                <Text size='xs' c='dimmed' ff='monospace'>
                  {renderShortId('LOG', 6, log?.entityId)}
                </Text>
              </Group>

              <Box mb={4} style={{ fontSize: 'var(--mantine-font-size-sm)' }}>
                <Text fw={700} component='span' c='dark.4'>
                  {log.user.name || log.user.email}
                </Text>
                <Text component='span' mx={4} c='dimmed'>
                  {actionDetail.label}
                </Text>
                <Text fw={600} component='span' c={actionDetail.color}>
                  {metadata?.after?.name || log?.entityType?.toUpperCase() || ''}
                </Text>
              </Box>

              <Text size='xs' c='dimmed' suppressHydrationWarning>
                {dayjs(log.createdAt).format('MMM DD, YYYY HH:mm:ss')} ({formatTimeAgo(log.createdAt)})
              </Text>
            </Box>

            <ActionIcon variant='subtle' color='gray' onClick={() => setExpanded(!expanded)}>
              <IconChevronDown size={18} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </ActionIcon>
          </Group>

          <DiffChange log={log} expanded={expanded} />
        </Box>
      </Group>
    </Box>
  );
};
