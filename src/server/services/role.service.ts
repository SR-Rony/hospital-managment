import { roleRepository } from "@/server/repositories/role.repository";
import { permissionRepository } from "@/server/repositories/permission.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { can, assertCan } from "@/lib/permissions/can";
import { ConflictError, NotFoundError } from "@/lib/errors";
import type { ActorContext } from "@/types/actor-context";
import type { RoleDTO, PermissionDTO } from "@/server/dtos/rbac.dto";

/**
 * Role management is scoped in Phase 4 to viewing the system role catalog
 * and editing which permissions each role grants. Creating/deleting
 * custom roles is a larger feature (key validation, migration of existing
 * assignments, etc.) deliberately deferred — the fixed role catalog from
 * Phase 1 (`src/config/roles.ts`) already covers every role the master
 * spec lists, so "manage permission grants per role" is what actually
 * delivers the "role management" + "granular permissions" acceptance
 * criteria without overbuilding a feature nothing currently needs.
 */
export const roleService = {
  async listRoles(actor: ActorContext): Promise<RoleDTO[]> {
    assertCan(actor, { permission: "role.view" });
    const roles = await roleRepository.listAllWithPermissions();
    return roles.map(toRoleDTO);
  },

  async listPermissions(actor: ActorContext): Promise<PermissionDTO[]> {
    assertCan(actor, { permission: "permission.view" });
    const permissions = await permissionRepository.listAll();
    return permissions.map((p) => ({
      id: p.id,
      key: p.key,
      resource: p.resource,
      action: p.action,
      description: p.description,
    }));
  },

  async updateRolePermissions(
    actor: ActorContext,
    roleId: string,
    permissionIds: string[],
  ): Promise<RoleDTO> {
    assertCan(actor, { permission: "permission.assign" });

    const role = await roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundError("Role not found.");
    }

    // SUPER_ADMIN's permission set is intentionally not editable through
    // this UI — it must always retain full access so there is always at
    // least one role capable of fixing a misconfigured permission system.
    // Removing this guard would let an admin accidentally lock everyone
    // (including themselves) out of the platform.
    if (role.key === "SUPER_ADMIN") {
      throw new ConflictError("The Super Admin role's permissions cannot be modified.");
    }

    const validPermissions = await permissionRepository.findManyByIds(permissionIds);
    if (validPermissions.length !== permissionIds.length) {
      throw new ConflictError("One or more selected permissions are invalid.");
    }

    await roleRepository.setPermissions(roleId, permissionIds);
    await securityEventRepository.record({
      userId: actor.userId,
      type: "ROLE_PERMISSIONS_CHANGED",
      metadata: { roleId, roleKey: role.key, permissionCount: permissionIds.length },
    });

    const updated = await roleRepository.findByIdWithPermissions(roleId);
    if (!updated) {
      throw new NotFoundError("Role not found after update.");
    }
    return toRoleDTO(updated);
  },

  /** Read-only check used by UI to decide whether to show edit controls at all. */
  canManagePermissions(actor: ActorContext): boolean {
    return can(actor, { permission: "permission.assign" }).allowed;
  },
};

interface RoleWithPermissions {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  rolePermissions: { permission: { id: string; key: string } }[];
}

function toRoleDTO(role: RoleWithPermissions): RoleDTO {
  return {
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description,
    isSystem: role.isSystem,
    permissionIds: role.rolePermissions.map((rp) => rp.permission.id),
    permissionKeys: role.rolePermissions.map((rp) => rp.permission.key),
  };
}
