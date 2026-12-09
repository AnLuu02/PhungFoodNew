'use client';
import { Box, Button, Flex, Group, Paper, Switch, Text } from '@mantine/core';
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FilterSection from '~/app/admin/role/components/sections/filter-section';
import PermissionSection from '~/app/admin/role/components/sections/permission-section';
import { FilterPermission, SelectedPermissions } from '~/app/admin/role/components/types';
import { ModalUpsertSkeleton } from '~/components/forms/modal-upsert-skeleton';
import { syncPermissions } from '~/lib/helpers/auth/sync-permissions';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { PermissionOption } from '~/server/modules/permission';
import { RoleDetail } from '~/server/modules/role';
import { api } from '~/trpc/react';

export default function UpdatePermissionForRole({
  id,
  setOpened
}: {
  id: string;

  setOpened: Dispatch<
    SetStateAction<{
      mode: 'update:role' | 'update:permissionForRole';
      data: any;
    } | null>
  >;
}) {
  const { data, isLoading: isLoadingRole } = api.Role.admin.getById.useQuery({ id, view: 'detail' }, { enabled: !!id });
  const { data: fetchPermissions, isLoading } = api.Permission.list.useQuery(
    { isAll: true, view: 'option', sort: [] },
    {
      enabled: !!id
    }
  );

  const role = data as RoleDetail;
  const permissions = (fetchPermissions?.items ?? []) as PermissionOption[];

  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [filter, setFilter] = useState<FilterPermission>();
  const [selectedPermissions, setSelectedPermissions] = useState<SelectedPermissions[]>([]);

  const defaultPermissions = useRef<Map<string, SelectedPermissions>>(new Map());

  useEffect(() => {
    const userPermission: SelectedPermissions[] = [];

    (role?.permissions ?? []).forEach(up => {
      const item = {
        id: up?.id,
        name: up?.name,
        description: up?.description ?? null,
        type: 'default' as const
      };

      userPermission.push(item);
      defaultPermissions.current.set(item.id, item);
    });

    setSelectedPermissions(userPermission);
  }, [role]);

  const hasChange = useMemo(() => {
    return syncPermissions(defaultPermissions.current, selectedPermissions).length > 0;
  }, [selectedPermissions]);

  const utils = api.useUtils();
  const mutationUpdate = api.Role.admin.upsertRole.useMutation({
    onSuccess: () => {
      setOpened(null);
      NotifySuccess('Cập nhật quyền thành công');
      utils.Role.admin.list.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (!role?.id) return;
      await mutationUpdate.mutateAsync({
        name: role?.name,
        id: id || '',
        viName: role?.viName || '',
        permissionPayload: selectedPermissions.map(({ id, type }: SelectedPermissions) => ({ id, type })) ?? []
      });
    } catch {
      NotifyError('Đã xảy ra ngoại lệ. ', 'Cập nhật quyền không thành công');
    } finally {
      setLoading(false);
    }
  };
  const handleFilter = useCallback((value: FilterPermission) => {
    setFilter(value);
  }, []);
  const handleSearch = useCallback((value: string) => {
    setSearchValue(value);
  }, []);
  const handleSelectedPermission = useCallback((values: SelectedPermissions[]) => {
    setSelectedPermissions(values);
  }, []);

  if (isLoadingRole || isLoading) {
    return <ModalUpsertSkeleton />;
  }

  return (
    <form onSubmit={handleSubmit}>
      <Text size='sm' mb={'lg'}>
        Tùy chỉnh quyền cho <b>{role?.viName}</b>. Điều này ảnh hưởng đến tất cả người dùng có vai trò này nhưng không
        có quyền tùy chỉnh.
      </Text>

      {role && (
        <Box className='space-y-6'>
          <Paper p={'lg'} className='sticky left-0 top-[65px] z-10 flex items-center justify-between bg-gray-100'>
            <Box>
              <Text fw={600}>{role.viName || 'Đang cập nhật'}</Text>
              <Text size='sm'>{role?.permissions?.length || 0} quyền được chỉ định</Text>
            </Box>
            <Group>
              <Switch
                label='Áp dụng tất cả'
                size='sm'
                checked={selectedPermissions.length === permissions.length}
                onChange={event => {
                  if (event.currentTarget.checked) {
                    const newData = permissions.map(({ id, name, description }) => {
                      const hasDefault = defaultPermissions.current.has(id);
                      if (hasDefault) {
                        return { id, name, description, type: 'default' as const };
                      }
                      return { id, name, description, type: 'added' as const };
                    });
                    setSelectedPermissions(newData);
                  } else {
                    setSelectedPermissions([]);
                  }
                }}
              />
              <Button type='submit' disabled={!hasChange} loading={loading}>
                Lưu thay đổi
              </Button>
              <Button
                variant='outline'
                size='xs'
                onClick={() => {
                  setSelectedPermissions([...defaultPermissions.current.values()]);
                }}
                disabled={!hasChange}
                className='disabled:border-1 disabled:border-solid disabled:border-gray-400 disabled:text-gray-400'
              >
                Đặt lại về ban đầu
              </Button>
            </Group>
          </Paper>

          <Box className='space-y-4'>
            <Flex align={'center'} justify={'space-between'}>
              <Group align='center' gap={4}>
                <Text fw={700} size='md'>
                  Quyền người dùng
                </Text>
                <Text size='sm'>(Có {selectedPermissions?.length} quyền)</Text>
              </Group>
              <FilterSection onFilterValue={handleFilter} onSearchValue={handleSearch} />
            </Flex>

            <PermissionSection
              searchValue={searchValue}
              filter={filter}
              selectedPermissions={selectedPermissions}
              defaultPermissions={defaultPermissions.current}
              onSelectedPermissions={handleSelectedPermission}
            />
          </Box>
        </Box>
      )}
    </form>
  );
}
