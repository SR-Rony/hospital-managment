import { prisma } from "@/lib/db/client";

export const verificationTokenRepository = {
  async create(input: {
    userId: string;
    tokenHash: string;
    type: "EMAIL_VERIFICATION" | "PASSWORD_RESET";
    expiresAt: Date;
  }) {
    return prisma.verificationToken.create({ data: input });
  },

  async findValidByHash(tokenHash: string, type: "EMAIL_VERIFICATION" | "PASSWORD_RESET") {
    return prisma.verificationToken.findFirst({
      where: { tokenHash, type, consumedAt: null, expiresAt: { gt: new Date() } },
    });
  },

  async consume(id: string) {
    return prisma.verificationToken.update({ where: { id }, data: { consumedAt: new Date() } });
  },

  /** Invalidates any outstanding unconsumed tokens of a given type for a user (e.g. before issuing a new one). */
  async invalidateOutstanding(userId: string, type: "EMAIL_VERIFICATION" | "PASSWORD_RESET") {
    return prisma.verificationToken.updateMany({
      where: { userId, type, consumedAt: null },
      data: { consumedAt: new Date() },
    });
  },
};
