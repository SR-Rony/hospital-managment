import { prisma } from "@/lib/db/client";

export const legalHoldRepository = {
  async hasActiveHold(resourceType: string, resourceId: string): Promise<boolean> {
    const hold = await prisma.legalHold.findFirst({
      where: { resourceType, resourceId, liftedAt: null },
    });
    return hold !== null;
  },

  async place(input: {
    resourceType: string;
    resourceId: string;
    reason: string;
    placedBy: string;
  }) {
    return prisma.legalHold.create({ data: input });
  },

  async lift(id: string, liftedBy: string) {
    return prisma.legalHold.update({ where: { id }, data: { liftedAt: new Date(), liftedBy } });
  },
};
