import { prisma } from "@/lib/db/client";

export const breakGlassRepository = {
  async create(input: {
    actorId: string;
    patientId: string;
    reason: string;
    scopeGranted: string[];
    expiresAt: Date;
  }) {
    return prisma.breakGlassEvent.create({ data: input });
  },

  async findActive(id: string) {
    return prisma.breakGlassEvent.findFirst({
      where: { id, status: "ACTIVE", expiresAt: { gt: new Date() } },
    });
  },

  async revoke(id: string) {
    return prisma.breakGlassEvent.update({ where: { id }, data: { status: "REVOKED" } });
  },

  async listPendingReview() {
    return prisma.breakGlassEvent.findMany({
      where: { reviews: { none: {} } },
      orderBy: { activatedAt: "desc" },
    });
  },

  async recordReview(input: {
    breakGlassEventId: string;
    reviewedBy: string;
    outcome: "JUSTIFIED" | "UNJUSTIFIED" | "NEEDS_FOLLOWUP";
    notes?: string;
  }) {
    return prisma.breakGlassReview.create({ data: input });
  },
};
