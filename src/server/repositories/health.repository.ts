import { prisma } from "@/lib/db/client";

export const healthRepository = {
  async ping(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  },
};
