import { RoleDetail } from '~/server/types';

export type FilterPermission =
  | 'view'
  | 'update'
  | 'delete'
  | 'create'
  | 'hasNotPermission'
  | 'hasPermission'
  | undefined;

export type SelectedPermissions = {
  id: string;
  name: string;
  description: string | null;
  type: 'deleted' | 'added' | 'default';
};

export type StateActionModal = {
  mode: 'update:role' | 'update:permissionForRole';
  data: RoleDetail | null;
};
