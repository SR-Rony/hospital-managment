import { prisma } from "@/lib/db/client";
import type { RoleKey } from "@/config/roles";

export const roleRepository = {
  async findByKey(key: RoleKey) {
    return prisma.role.findUnique({ where: { key } });
  },

  async findById(id: string) {
    return prisma.role.findUnique({ where: { id } });
  },

  async listAll() {
    return prisma.role.findMany({ orderBy: { name: "asc" } });
  },

  async listAllWithPermissions() {
    return prisma.role.findMany({
      include: { rolePermissions: { include: { permission: true } } },
      orderBy: { name: "asc" },
    });
  },

  async findByIdWithPermissions(id: string) {
    return prisma.role.findUnique({
      where: { id },
      include: { rolePermissions: { include: { permission: true } } },
    });
  },

  /**
   * Replaces a role's entire permission set in one transaction — delete
   * the existing grants and insert the new set — rather than diffing
   * add/remove one at a time. Simpler and avoids leaving a stale grant
   * behind if a partial update failed halfway through.
   */
  async setPermissions(roleId: string, permissionIds: string[]) {
    return prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId } });
      if (permissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
        });
      }
    });
  },
  async countUsersWithRole(roleId: string) {
    return prisma.userRole.count({ where: { roleId } });
  },
};
