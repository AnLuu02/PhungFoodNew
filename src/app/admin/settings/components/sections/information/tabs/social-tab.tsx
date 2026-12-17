'use client';

import { Box, Button, Flex, Paper, TabsPanel, Text, Title } from '@mantine/core';
import { IconGlobe, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { SocialLinkModal } from '~/app/admin/settings/components/modals/modal-create-social';
import { SocialTabItem } from '~/app/admin/settings/components/sections/information/items/social-tab-items';
import { SocialSafe } from '~/server/modules/restaurant/socials';
import { StateWithPayload } from '~/shared';

export const SocialTab = () => {
  const { control } = useFormContext();
  const socials = useWatch({ control, name: 'socials' }) as SocialSafe[];
  const restaurantId = useWatch({ control, name: 'restaurantId' }) as string;
  const [openedSocial, setOpenedSocial] = useState<StateWithPayload<SocialSafe>>({ isOpened: false });

  if (!restaurantId) return null;

  return (
    <>
      <TabsPanel value='social' className='space-y-6'>
        <Paper shadow='md' p={'lg'} className='bg-gray-100 dark:bg-dark-card'>
          <Flex align={'center'} justify={'space-between'}>
            <Box mb={'md'}>
              <Title order={4} className='flex items-center gap-2 font-quicksand'>
                <IconGlobe className='h-5 w-5' />
                Liên kết truyền thông xã hội
              </Title>
              <Text fw={600} size={'sm'} c={'dimmed'}>
                Kết nối các tài khoản mạng xã hội của bạn để tăng khả năng hiển thị
              </Text>
            </Box>
            <Button
              variant='outline'
              leftSection={<IconPlus size={16} />}
              onClick={() => {
                setOpenedSocial({ isOpened: true });
              }}
            >
              Thêm
            </Button>
          </Flex>
          <Box className='space-y-4'>
            {socials && socials?.length > 0 && (
              <Box className='space-y-2'>
                {socials?.map((item, index: number) => {
                  return <SocialTabItem key={item.id} item={item} index={index} setOpenedSocial={setOpenedSocial} />;
                })}
              </Box>
            )}
          </Box>
        </Paper>
        <SocialLinkModal
          onClose={() => setOpenedSocial({ isOpened: false })}
          opened={openedSocial}
          restaurantId={restaurantId}
          index={socials?.length}
        />
      </TabsPanel>
    </>
  );
};
