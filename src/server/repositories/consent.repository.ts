import { prisma } from "@/lib/db/client";

export const consentRepository = {
  async listForPatient(patientId: string) {
    return prisma.consent.findMany({ where: { patientId } });
  },

  /** Upserts the current consent state and records the change as a new version (never overwrites history). */
  async setStatus(input: {
    patientId: string;
    purpose: "TREATMENT" | "DATA_SHARING_INSURER" | "RESEARCH" | "MARKETING_COMMUNICATIONS";
    status: "GRANTED" | "REVOKED";
    changedBy: string;
    reason?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const consent = await tx.consent.upsert({
        where: { patientId_purpose: { patientId: input.patientId, purpose: input.purpose } },
        update: { status: input.status },
        create: { patientId: input.patientId, purpose: input.purpose, status: input.status },
      });

      await tx.consentVersion.create({
        data: {
          consentId: consent.id,
          status: input.status,
          changedBy: input.changedBy,
          reason: input.reason,
        },
      });

      return consent;
    });
  },

  async listHistory(patientId: string, purpose: string) {
    return prisma.consentVersion.findMany({
      where: { consent: { patientId, purpose: purpose as never } },
      orderBy: { createdAt: "desc" },
    });
  },
};
