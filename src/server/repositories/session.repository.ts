import { prisma } from "@/lib/db/client";

export const sessionRepository = {
  async create(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    ip?: string;
    userAgent?: string;
  }) {
    return prisma.session.create({ data: input });
  },

  async findActiveByTokenHash(tokenHash: string) {
    return prisma.session.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: {
        user: {
          include: {
            roles: {
              include: {
                role: { include: { rolePermissions: { include: { permission: true } } } },
              },
            },
            patient: { select: { id: true } },
          },
        },
      },
    });
  },

  async revoke(sessionId: string) {
    return prisma.session.update({ where: { id: sessionId }, data: { revokedAt: new Date() } });
  },

  async revokeByTokenHash(tokenHash: string) {
    return prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  async revokeAllForUser(userId: string, exceptSessionId?: string) {
    return prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
      },
      data: { revokedAt: new Date() },
    });
  },

  async listActiveForUser(userId: string) {
    return prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
  },
};
