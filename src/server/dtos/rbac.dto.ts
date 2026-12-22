export interface PermissionDTO {
  id: string;
  key: string;
  resource: string;
  action: string;
  description: string | null;
}

export interface RoleDTO {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissionIds: string[];
  permissionKeys: string[];
}

export interface UserSummaryDTO {
  id: string;
  email: string;
  fullName: string;
  status: string;
  createdAt: string;
  roles: { id: string; key: string; name: string }[];
}
