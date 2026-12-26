'use client';

import {
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon
} from '@mantine/core';
import { IconInfoCircle, IconPhoto, IconPlus } from '@tabler/icons-react';
import { FieldArrayWithId } from 'react-hook-form';
import {
  BannerRole,
  BannerSectionFormValues,
  BannerSectionItemFormValues,
  BannerSectionItemInput,
  SectionType
} from '~/shared';
import { BannerItemCard } from './banner-item-card';
import { SectionHeading } from './shared';

interface MixGroups {
  carousel: number[];
  rightTop: number[];
  rightBottom: number[];
}

interface BannerItemsPanelProps {
  fields: FieldArrayWithId<BannerSectionFormValues, 'items', 'id'>[];
  watchedItems: BannerSectionItemFormValues[];
  sectionType: SectionType;
  mixGroups: MixGroups;
  itemLimit: number;
  canAddItem: boolean;
  collapsedItems: Set<string>;
  isValidating: boolean;
  canAddRole: (role: BannerRole) => boolean;
  onAddItem: () => void;
  onAddItemByRole: (role: BannerRole) => void;
  onCollapseAll: () => void;
  onExpandAll: () => void;
  onToggleCollapse: (itemId: string) => void;
  onMoveItem: (index: number, direction: -1 | 1) => void;
  onDuplicateItem: (index: number) => void;
  onRemoveItem: (index: number) => void;
  onFileChange: (value: File | null) => void;
  setImageDelete: React.Dispatch<React.SetStateAction<Map<string, BannerSectionItemInput>>>;
}

export function BannerItemsPanel({
  fields,
  watchedItems,
  sectionType,
  mixGroups,
  itemLimit,
  canAddItem,
  collapsedItems,
  isValidating,
  canAddRole,
  onAddItem,
  onAddItemByRole,
  onCollapseAll,
  onExpandAll,
  onToggleCollapse,
  onMoveItem,
  onDuplicateItem,
  onRemoveItem,
  onFileChange,
  setImageDelete
}: BannerItemsPanelProps) {
  const renderItemCard = (index: number) => {
    const item = fields[index];
    const currentItem = watchedItems[index];

    if (!item) return null;

    return (
      <BannerItemCard
        key={item.id}
        fieldId={item.id}
        index={index}
        totalItems={fields.length}
        sectionType={sectionType}
        currentItem={currentItem}
        isCollapsed={collapsedItems.has(item.id)}
        canAddItem={canAddItem}
        isValidating={isValidating}
        onToggleCollapse={onToggleCollapse}
        onMove={onMoveItem}
        onDuplicate={onDuplicateItem}
        onRemove={onRemoveItem}
        onFileChange={onFileChange}
        setImageDelete={setImageDelete}
      />
    );
  };

  const renderItemGroup = ({
    title,
    description,
    indices,
    role,
    maxItems
  }: {
    title: string;
    description: string;
    indices: number[];
    role: BannerRole;
    maxItems?: number;
  }) => (
    <Paper withBorder p='md' className='border-slate-200 bg-slate-50/50 dark:border-[#444444] dark:bg-[#242424]'>
      <Stack gap='md'>
        <Group justify='space-between' align='flex-start'>
          <Box>
            <Text fw={700} size='sm' className='text-slate-900 dark:text-[#C9C9BF]'>
              {title}
            </Text>
            <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
              {description}
            </Text>
          </Box>

          <Badge
            variant='light'
            className={
              indices.length > 0
                ? 'bg-teal-50 text-teal-700 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'
                : 'bg-slate-100 text-slate-600 dark:bg-[#333333] dark:text-[#9ca3af]'
            }
          >
            {indices.length}
            {maxItems ? ` / ${maxItems}` : ''}
          </Badge>
        </Group>

        {indices.length > 0 ? (
          <Stack gap='sm'>{indices.map(index => renderItemCard(index))}</Stack>
        ) : (
          <Center
            py='lg'
            className='rounded-md border border-dashed border-slate-300 bg-white dark:border-[#444444] dark:bg-[#2E2E2E]'
          >
            <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
              Chưa có ấn phẩm ở vị trí này.
            </Text>
          </Center>
        )}

        <Button
          variant='light'
          size='sm'
          leftSection={<IconPlus size={15} />}
          disabled={!canAddRole(role)}
          onClick={() => onAddItemByRole(role)}
          fullWidth
          className='bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/25 disabled:dark:bg-[#333333] disabled:dark:text-[#9ca3af]/60'
        >
          Thêm ấn phẩm
        </Button>
      </Stack>
    </Paper>
  );

  return (
    <Paper
      withBorder
      p={{ base: 'md', sm: 'lg' }}
      className='border-slate-200 bg-white text-slate-900 dark:border-[#444444] dark:bg-[#2E2E2E] dark:text-[#C9C9BF]'
    >
      <Stack gap='md'>
        <Group justify='space-between' align='center' wrap='wrap' gap='sm'>
          <SectionHeading
            icon={<IconPhoto size={19} />}
            title='Thư viện ấn phẩm (Media Assets)'
            description='Quản lý hình ảnh, thứ tự trình chiếu và lịch phát sóng của từng banner.'
          />

          <Group gap='xs'>
            <Button
              size='xs'
              variant='subtle'
              onClick={onCollapseAll}
              className='text-slate-600 hover:bg-slate-100 dark:text-[#9ca3af] dark:hover:bg-[#333333] dark:hover:text-[#C9C9BF]'
            >
              Thu gọn tất cả
            </Button>

            <Button
              size='xs'
              variant='subtle'
              onClick={onExpandAll}
              className='text-teal-700 hover:bg-teal-50 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/15'
            >
              Mở rộng tất cả
            </Button>

            <Badge
              variant='light'
              size='md'
              className='bg-teal-50 text-teal-700 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'
            >
              {fields.length} / {itemLimit} ấn phẩm
            </Badge>
          </Group>
        </Group>

        <Divider className='border-slate-100 dark:border-[#424242]' />

        {fields.length === 0 ? (
          <Center
            py={48}
            className='rounded-md border border-dashed border-slate-300 bg-slate-50/50 dark:border-[#444444] dark:bg-[#242424]'
          >
            <Stack align='center' gap='xs'>
              <ThemeIcon
                variant='light'
                size={54}
                radius='xl'
                className='bg-teal-50 text-teal-700 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'
              >
                <IconPhoto size={26} />
              </ThemeIcon>

              <Text fw={650} size='sm' mt={4} className='text-slate-900 dark:text-[#C9C9BF]'>
                Chưa có ấn phẩm banner nào
              </Text>

              <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                Thêm hình ảnh đầu tiên để bắt đầu xây dựng khu vực hiển thị này.
              </Text>

              <Button
                mt='xs'
                leftSection={<IconPlus size={16} />}
                onClick={onAddItem}
                className='bg-[#00BFA6] text-[#1e1e1e] hover:bg-[#00BFA6]/90'
              >
                Thêm banner mới
              </Button>
            </Stack>
          </Center>
        ) : sectionType === SectionType.MIX ? (
          <Stack gap='md'>
            <Paper
              withBorder
              p='md'
              className='border-slate-200 bg-slate-50/50 dark:border-[#444444] dark:bg-[#242424]'
            >
              <Stack gap='md'>
                <Group justify='space-between' align='flex-start'>
                  <Box>
                    <Text fw={700} size='sm' className='text-slate-900 dark:text-[#C9C9BF]'>
                      Băng chuyền chính bên trái
                    </Text>
                    <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                      Các banner sẽ lần lượt trượt tại khung lớn bên trái.
                    </Text>
                  </Box>

                  <Badge variant='light' className='bg-teal-50 text-teal-700 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6]'>
                    {mixGroups.carousel.length} slide
                  </Badge>
                </Group>

                {mixGroups.carousel.length > 0 ? (
                  <Stack gap='sm'>{mixGroups.carousel.map(index => renderItemCard(index))}</Stack>
                ) : (
                  <Center
                    py='lg'
                    className='rounded-md border border-dashed border-slate-300 bg-white dark:border-[#444444] dark:bg-[#2E2E2E]'
                  >
                    <Text size='xs' className='text-slate-500 dark:text-[#9ca3af]'>
                      Chưa có slide nào.
                    </Text>
                  </Center>
                )}

                <Button
                  variant='light'
                  leftSection={<IconPlus size={16} />}
                  onClick={() => onAddItemByRole(BannerRole.SLIDE)}
                  disabled={!canAddRole(BannerRole.SLIDE)}
                  fullWidth
                  className='bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-[#00BFA6]/15 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/25 disabled:dark:bg-[#333333] disabled:dark:text-[#9ca3af]/60'
                >
                  Thêm slide trình chiếu
                </Button>
              </Stack>
            </Paper>

            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing='md'>
              {renderItemGroup({
                title: 'Banner phụ bên phải - Trên',
                description: 'Vị trí cố định phía trên bên phải.',
                indices: mixGroups.rightTop,
                role: BannerRole.SIDE_FIXED_RIGHT_TOP,
                maxItems: 1
              })}

              {renderItemGroup({
                title: 'Banner phụ bên phải - Dưới',
                description: 'Vị trí cố định phía dưới bên phải.',
                indices: mixGroups.rightBottom,
                role: BannerRole.SIDE_FIXED_RIGHT_BOTTOM,
                maxItems: 1
              })}
            </SimpleGrid>
          </Stack>
        ) : (
          <Stack gap='md'>{fields.map((_, index) => renderItemCard(index))}</Stack>
        )}

        {fields.length > 0 && (
          <Button
            variant='outline'
            leftSection={<IconPlus size={17} />}
            onClick={onAddItem}
            disabled={!canAddItem}
            fullWidth
            className='border-dashed border-teal-600/60 text-teal-700 hover:bg-teal-50 dark:border-[#00BFA6]/55 dark:text-[#00BFA6] dark:hover:bg-[#00BFA6]/10 disabled:dark:border-[#444444] disabled:dark:text-[#9ca3af]/60'
          >
            Thêm ấn phẩm mới
          </Button>
        )}

        {sectionType === 'SINGLE_BANNER' && (
          <Alert
            variant='light'
            icon={<IconInfoCircle size={17} className='text-[#00BFA6]' />}
            className='border border-teal-200/70 bg-teal-50/70 text-slate-800 dark:border-[#00BFA6]/35 dark:bg-[#242424] dark:text-[#C9C9BF]'
          >
            Bố cục Banner đơn chỉ cho phép duy nhất một ấn phẩm trong khu vực này.
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}
