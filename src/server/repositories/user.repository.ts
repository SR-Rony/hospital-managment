import { prisma } from "@/lib/db/client";
import type { RoleKey } from "@/config/roles";
import type { PermissionKey } from "@/config/permissions";

export const userRepository = {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id, deletedAt: null } });
  },

  /** Loads a user with their resolved roles and the flattened permission set — the data ActorContext needs. */
  async findByIdWithAccess(id: string) {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        roles: {
          include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
        },
        patient: { select: { id: true } },
      },
    });
  },

  async createPatientUser(input: {
    email: string;
    passwordHash: string;
    fullName: string;
    phone?: string;
    facilityId: string;
    patientRoleId: string;
    patientNumber: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          fullName: input.fullName,
          phone: input.phone,
          facilityId: input.facilityId,
          status: "PENDING_VERIFICATION",
        },
      });

      await tx.userRole.create({
        data: { userId: user.id, roleId: input.patientRoleId },
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          facilityId: input.facilityId,
          patientNumber: input.patientNumber,
        },
      });

      return { user, patient };
    });
  },

  async markEmailVerified(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: new Date(), status: "ACTIVE" },
    });
  },

  async updatePasswordHash(userId: string, passwordHash: string) {
    return prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  },

  async updateLockoutState(
    userId: string,
    state: { failedLoginAttempts: number; lockedUntil: Date | null },
  ) {
    return prisma.user.update({ where: { id: userId }, data: state });
  },

  /** Paginated listing for the admin Users screen, with resolved roles. */
  async listWithRoles(params: { search?: string; limit?: number } = {}) {
    const { search, limit = 50 } = params;
    return prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { roles: { include: { role: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  async setStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
    return prisma.user.update({ where: { id: userId }, data: { status } });
  },

  async assignRole(userId: string, roleId: string) {
    // Prisma compound unique inputs require string facilityId; global
    // (null-scoped) assignments must use findFirst + create instead of upsert.
    const existing = await prisma.userRole.findFirst({
      where: { userId, roleId, facilityId: null },
    });
    if (existing) return existing;
    return prisma.userRole.create({ data: { userId, roleId } });
  },

  async revokeRole(userId: string, roleId: string) {
    return prisma.userRole.deleteMany({ where: { userId, roleId } });
  },
};

export interface UserAccessRow {
  id: string;
  facilityId: string | null;
  departmentId: string | null;
  patient: { id: string } | null;
  roles: { role: { key: string; rolePermissions: { permission: { key: string } }[] } }[];
}

/** Flattens the loaded relations above into the arrays ActorContext expects. */
export function extractRolesAndPermissions(user: UserAccessRow): {
  roles: RoleKey[];
  permissions: PermissionKey[];
} {
  const roles = user.roles.map((ur) => ur.role.key as RoleKey);
  const permissionSet = new Set<PermissionKey>();
  for (const ur of user.roles) {
    for (const rp of ur.role.rolePermissions) {
      permissionSet.add(rp.permission.key as PermissionKey);
    }
  }
  return { roles, permissions: Array.from(permissionSet) };
}
