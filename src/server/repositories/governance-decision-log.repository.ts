import { prisma } from "@/lib/db/client";

export const governanceDecisionLogRepository = {
  async record(input: {
    actorId: string;
    action: string;
    resourceType: string;
    resourceId?: string;
    patientId?: string;
    purpose: string;
    riskLevel: string;
    allowed: boolean;
    denyReason?: string;
    requiredControls: string[];
    correlationId: string;
  }) {
    return prisma.governanceDecisionLog.create({ data: input });
  },

  async listForPatient(patientId: string, limit = 20) {
    return prisma.governanceDecisionLog.findMany({
      where: { patientId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};
