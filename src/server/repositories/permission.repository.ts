import { prisma } from "@/lib/db/client";

export const permissionRepository = {
  async listAll() {
    return prisma.permission.findMany({ orderBy: [{ resource: "asc" }, { action: "asc" }] });
  },

  async findManyByIds(ids: string[]) {
    return prisma.permission.findMany({ where: { id: { in: ids } } });
  },
};
