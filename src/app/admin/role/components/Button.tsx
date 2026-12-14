'use client';

import { ActionIcon, Box, Button, FileButton, Group, Modal, ScrollAreaAutosize, Table, Title } from '@mantine/core';
import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import PermissionUpsert from '~/app/admin/role/components/forms/permission/permission-upsert';
import RoleUpsert from '~/app/admin/role/components/forms/role-upsert';
import { onHandleModalAction } from '~/lib/helpers/ui/button-action';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { formatDataExcel } from '~/lib/utils/format';
import { PermissionDetail, PermissionOption } from '~/server/modules/permission';
import { RoleSafe } from '~/server/modules/role';
import { RoleInput } from '~/shared/schema/role.schema';
import { api } from '~/trpc/react';
import { StateActionModal } from './types';
const mapFieldsRole: Record<string, string> = {
  'Vai trò': 'name',
  'Phiên âm': 'viName',
  Quyền: 'permissionId'
};

export function CreateManyRoleButton() {
  const [data, setData] = useState<any[]>([]);
  const [opened, setOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const utils = api.useUtils();

  const resetFileInput = () => {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };
  const importMutation = api.Role.admin.createManyRole.useMutation({
    onSuccess: () => {
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      utils.Role.admin.list.invalidate();
      setOpened(false);
      setData([]);
      setLoading(false);
      resetFileInput();
    },
    onError: error => {
      setLoading(false);
      NotifyError('Import thất bại! Sai định dạng dữ liệu.');
    }
  });

  const handleFileUpload = async (file: File) => {
    const allowedExtensions = ['xlsx', 'xls'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      resetFileInput();
      return NotifyError('Định dạng file không hợp lệ. Vui lòng chọn file Excel (.xlsx, .xls)');
    }

    try {
      const XLSX = await import('xlsx');

      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'buffer' });

      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        resetFileInput();
        return NotifyError('Không tìm thấy sheet nào trong file Excel');
      }
      const sheet = workbook.Sheets[firstSheetName];
      if (!sheet) {
        resetFileInput();
        return NotifyError('Không thể đọc sheet từ file Excel');
      }
      const rows = XLSX.utils.sheet_to_json(sheet);

      setData(rows);
      setOpened(true);
    } catch {
      resetFileInput();
      NotifyError('Lỗi khi đọc file. Vui lòng kiểm tra lại.');
    }
  };

  const handleImport = async () => {
    try {
      setLoading(true);
      const formatData_: any = formatDataExcel(mapFieldsRole, data);
      let reduceData: RoleInput[] = formatData_.reduce((acc: RoleInput[], row: any) => {
        const existingRole = acc.find(item => item['name'] === row['name']);

        if (existingRole) {
          existingRole['permissionPayload'].push({ ...row['permissionId'], type: 'default' as const });
        } else {
          acc.push({
            name: row['name'],
            viName: row['viName'],
            default: false,
            permissionPayload: [{ ...row['permissionId'], type: 'default' as const }]
          });
        }
        return acc;
      }, []);
      await importMutation.mutateAsync({
        data: reduceData
      });
    } catch {
      setLoading(false);
      NotifyError('Import thất bại! Sai định dạng dữ liệu.');
    }
  };
  const { data: fetchRole } = api.Role.admin.list.useQuery({ isAll: true, view: 'safe', sort: [] });
  const roles = (fetchRole?.items ?? []) as RoleSafe[];
  const handleExport = async () => {
    if (roles.length === 0) {
      return NotifyError('Không có dữ liệu để xuất.');
    }
    const XLSX = await import('xlsx');

    const exportData = roles.map((item: RoleSafe) => ({
      ID: item.id,
      'Vai trò': item.name
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Role');

    XLSX.writeFile(workbook, `vai_tro - ${new Date().getTime()}.xlsx`);
  };

  return (
    <>
      <Group>
        <FileButton disabled={opened} onChange={file => file && handleFileUpload(file)} accept='xlsx,xls'>
          {props => (
            <Button disabled={opened} variant='outline' {...props}>
              Import dữ liệu
            </Button>
          )}
        </FileButton>
        <Button variant='danger' onClick={handleExport} disabled={roles.length === 0}>
          Export Excel
        </Button>
      </Group>

      <Modal
        zIndex={150}
        size={'xl'}
        opened={opened}
        onClose={() => {
          setOpened(false);
          resetFileInput();
        }}
        title={
          <Title order={3} className='font-quicksand'>
            Xem trước dữ liệu
          </Title>
        }
      >
        <ScrollAreaAutosize mah={480} scrollbarSize={5}>
          <Box className={`tableAdmin w-full overflow-x-auto`}>
            <Table striped highlightOnHover withTableBorder withColumnBorders>
              <Table.Thead className='text-sm uppercase leading-normal'>
                <Table.Tr>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    STT
                  </Table.Th>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    Vai trò
                  </Table.Th>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    Quyền
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.map((row, index) => (
                  <Table.Tr key={index}>
                    <Table.Td className='text-sm'>{index + 1}</Table.Td>
                    <Table.Td className='text-sm'>{row['Vai trò']}</Table.Td>
                    <Table.Td className='text-sm'>{row['Quyền']}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>
        </ScrollAreaAutosize>
        <Group mt='md' align='flex-end'>
          <Button
            color='red'
            onClick={() => {
              setOpened(false);
              resetFileInput();
            }}
          >
            Hủy
          </Button>
          <Button onClick={handleImport} loading={loading}>
            Import
          </Button>
        </Group>
      </Modal>
    </>
  );
}
export function CreateRoleButton() {
  const [opened, setOpened] = useState<StateActionModal | null>(null);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened({ mode: 'update:role', data: null })}>
        Tạo mới
      </Button>
      <Modal
        zIndex={150}
        closeOnClickOutside={false}
        opened={opened !== null}
        size={'80%'}
        className='overflow-hidden'
        onClose={() => setOpened(null)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo vai trò mới
          </Title>
        }
      >
        <RoleUpsert setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeleteRoleButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationDelete = api.Role.admin.deleteRole.useMutation({
    onSuccess: () => {
      utils.Permission.list.invalidate();
      utils.Role.admin.list.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  return (
    <>
      <ActionIcon
        variant='subtle'
        color='red'
        onClick={() => {
          id &&
            onHandleModalAction({
              type: 'delete',
              customProps: {
                onConfirm: async () => {
                  await mutationDelete.mutateAsync(id);
                }
              }
            });
        }}
      >
        <IconTrash size={24} />
      </ActionIcon>
    </>
  );
}

const mapFieldsPermission: Record<string, string> = {
  Quyền: 'name',
  'Mô tả': 'description'
};

export function CreateManyPermissionButton() {
  const [data, setData] = useState<any[]>([]);
  const [opened, setOpened] = useState(false);
  const [loading, setLoading] = useState(false);
  const utils = api.useUtils();

  const resetFileInput = () => {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };
  const importMutation = api.Permission.createManyPermission.useMutation({
    onSuccess: data => {
      NotifySuccess('Chúc mừng bạn đã thao tác thành công.');
      utils.Permission.list.invalidate();
      setOpened(false);
      setData([]);
      setLoading(false);
      resetFileInput();
    },
    onError: error => {
      setLoading(false);
      NotifyError('Import thất bại! Sai định dạng dữ liệu.');
    }
  });

  const handleFileUpload = async (file: File) => {
    const allowedExtensions = ['xlsx', 'xls'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      resetFileInput();
      return NotifyError('Định dạng file không hợp lệ. Vui lòng chọn file Excel (.xlsx, .xls)');
    }

    try {
      const XLSX = await import('xlsx');
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'buffer' });

      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        resetFileInput();
        return NotifyError('Không tìm thấy sheet nào trong file Excel');
      }
      const sheet = workbook.Sheets[firstSheetName];
      if (!sheet) {
        resetFileInput();
        return NotifyError('Không thể đọc sheet từ file Excel');
      }
      const rows = XLSX.utils.sheet_to_json(sheet);
      setData(rows);
      setOpened(true);
    } catch {
      resetFileInput();
      NotifyError('Lỗi khi đọc file. Vui lòng kiểm tra lại.');
    }
  };

  const handleImport = async () => {
    try {
      setLoading(true);
      const formatData_: any = formatDataExcel(mapFieldsPermission, data);
      await importMutation.mutateAsync({ data: formatData_ });
    } catch {
      setLoading(false);
      NotifyError('Import thất bại! Sai định dạng dữ liệu.');
    }
  };
  const { data: fetchPermission } = api.Permission.list.useQuery({ isAll: true, view: 'option', sort: [] });
  const permissions = (fetchPermission?.items ?? []) as PermissionOption[];
  const handleExport = async () => {
    if (permissions.length === 0) {
      return NotifyError('Không có dữ liệu để xuất.');
    }

    const XLSX = await import('xlsx');
    const exportData = permissions.map((item: PermissionOption) => ({
      ID: item.id,
      Quyền: item.name,
      'Mô tả': item.description || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Permission');

    XLSX.writeFile(workbook, `Quyền - ${new Date().getTime()}.xlsx`);
  };

  return (
    <>
      <Group>
        <FileButton disabled={opened} onChange={file => file && handleFileUpload(file)} accept='xlsx,xls'>
          {props => (
            <Button disabled={opened} variant='outline' {...props}>
              Import dữ liệu
            </Button>
          )}
        </FileButton>
        <Button variant='danger' onClick={handleExport}>
          Export Excel
        </Button>
      </Group>

      <Modal
        zIndex={150}
        size={'xl'}
        opened={opened}
        onClose={() => {
          setOpened(false);
          resetFileInput();
        }}
        title={
          <Title order={3} className='font-quicksand'>
            Xem trước dữ liệu
          </Title>
        }
      >
        <ScrollAreaAutosize mah={480} scrollbarSize={5}>
          <Box className={`tableAdmin w-full overflow-x-auto`}>
            <Table striped highlightOnHover withTableBorder withColumnBorders>
              <Table.Thead className='text-sm uppercase leading-normal'>
                <Table.Tr>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    STT
                  </Table.Th>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    Quyền
                  </Table.Th>
                  <Table.Th className='text-sm' style={{ minWidth: 100 }}>
                    Mô tả
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.map((row, index) => (
                  <Table.Tr key={index}>
                    <Table.Td className='text-sm'>{index + 1}</Table.Td>
                    <Table.Td className='text-sm'>{row['Quyền']}</Table.Td>
                    <Table.Td className='text-sm'>{row['Mô tả']}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>
        </ScrollAreaAutosize>
        <Group mt='md' align='flex-end' justify='flex-end' w={'100%'}>
          <Button
            color='red'
            onClick={() => {
              setOpened(false);
              resetFileInput();
            }}
          >
            Hủy
          </Button>
          <Button onClick={handleImport} loading={loading}>
            Import
          </Button>
        </Group>
      </Modal>
    </>
  );
}
export function CreatePermissionButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
        Tạo mới
      </Button>
      <Modal
        closeOnClickOutside={false}
        zIndex={150}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo quyền mới
          </Title>
        }
      >
        <PermissionUpsert setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function UpdatePermissionButton({ permission }: { permission: PermissionDetail }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <ActionIcon variant='subtle' color='blue' onClick={() => setOpened(true)}>
        <IconEdit size={24} />
      </ActionIcon>
      <Modal
        closeOnClickOutside={false}
        zIndex={150}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Cập nhật quyền
          </Title>
        }
      >
        <PermissionUpsert permission={permission} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeletePermissionButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationDelete = api.Permission.deletePermission.useMutation({
    onSuccess: () => {
      utils.Permission.list.invalidate();
      utils.Role.admin.list.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  return (
    <>
      <ActionIcon
        variant='subtle'
        color='red'
        onClick={() => {
          id &&
            onHandleModalAction({
              type: 'delete',
              customProps: {
                onConfirm: async () => {
                  await mutationDelete.mutateAsync(id);
                }
              }
            });
        }}
      >
        <IconTrash size={24} />
      </ActionIcon>
    </>
  );
}
