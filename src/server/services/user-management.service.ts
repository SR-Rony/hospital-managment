import { userRepository } from "@/server/repositories/user.repository";
import { roleRepository } from "@/server/repositories/role.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { assertCan } from "@/lib/permissions/can";
import { ConflictError, NotFoundError } from "@/lib/errors";
import type { ActorContext } from "@/types/actor-context";
import type { UserSummaryDTO } from "@/server/dtos/rbac.dto";

export const userManagementService = {
  async listUsers(actor: ActorContext, search?: string): Promise<UserSummaryDTO[]> {
    assertCan(actor, { permission: "user.view" });
    const users = await userRepository.listWithRoles({ search });
    return users.map(toUserSummaryDTO);
  },

  async assignRole(actor: ActorContext, userId: string, roleId: string): Promise<void> {
    assertCan(actor, { permission: "user.assign_role" });

    const [targetUser, role] = await Promise.all([
      userRepository.findById(userId),
      roleRepository.findById(roleId),
    ]);
    if (!targetUser) throw new NotFoundError("User not found.");
    if (!role) throw new NotFoundError("Role not found.");

    await userRepository.assignRole(userId, roleId);
    await securityEventRepository.record({
      userId: actor.userId,
      type: "USER_ROLE_ASSIGNED",
      metadata: { targetUserId: userId, roleKey: role.key },
    });
  },

  async revokeRole(actor: ActorContext, userId: string, roleId: string): Promise<void> {
    assertCan(actor, { permission: "user.assign_role" });

    const role = await roleRepository.findById(roleId);
    if (!role) throw new NotFoundError("Role not found.");

    if (role.key === "SUPER_ADMIN") {
      if (actor.userId === userId) {
        throw new ConflictError("You cannot remove your own Super Admin role.");
      }
      const remainingSuperAdmins = await roleRepository.countUsersWithRole(roleId);
      if (remainingSuperAdmins <= 1) {
        throw new ConflictError("Cannot remove the last remaining Super Admin.");
      }
    }

    await userRepository.revokeRole(userId, roleId);
    await securityEventRepository.record({
      userId: actor.userId,
      type: "USER_ROLE_REVOKED",
      metadata: { targetUserId: userId, roleKey: role.key },
    });
  },

  async suspendUser(actor: ActorContext, userId: string): Promise<void> {
    assertCan(actor, { permission: "user.suspend" });
    if (actor.userId === userId) {
      throw new ConflictError("You cannot suspend your own account.");
    }

    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError("User not found.");

    await userRepository.setStatus(userId, "SUSPENDED");
    await securityEventRepository.record({
      userId: actor.userId,
      type: "USER_SUSPENDED",
      metadata: { targetUserId: userId },
    });
  },

  async reactivateUser(actor: ActorContext, userId: string): Promise<void> {
    assertCan(actor, { permission: "user.suspend" });

    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError("User not found.");

    await userRepository.setStatus(userId, "ACTIVE");
    await securityEventRepository.record({
      userId: actor.userId,
      type: "USER_REACTIVATED",
      metadata: { targetUserId: userId },
    });
  },
};

interface UserWithRoles {
  id: string;
  email: string;
  fullName: string;
  status: string;
  createdAt: Date;
  roles: { role: { id: string; key: string; name: string } }[];
}

function toUserSummaryDTO(user: UserWithRoles): UserSummaryDTO {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    roles: user.roles.map((ur) => ({ id: ur.role.id, key: ur.role.key, name: ur.role.name })),
  };
}
