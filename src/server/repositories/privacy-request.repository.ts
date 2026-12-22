import { prisma } from "@/lib/db/client";

export const privacyRequestRepository = {
  async create(input: {
    patientId: string;
    type: "DATA_EXPORT" | "ACCOUNT_DELETION";
    status: "PENDING" | "APPROVED" | "DENIED" | "COMPLETED";
    decision?: string;
    decisionNote?: string;
  }) {
    return prisma.privacyRequest.create({ data: input });
  },

  async listForPatient(patientId: string) {
    return prisma.privacyRequest.findMany({
      where: { patientId },
      orderBy: { requestedAt: "desc" },
    });
  },

  async listPending() {
    return prisma.privacyRequest.findMany({
      where: { status: "PENDING" },
      include: { patient: { include: { user: { select: { fullName: true, email: true } } } } },
      orderBy: { requestedAt: "asc" },
    });
  },

  async resolve(
    id: string,
    input: { status: "APPROVED" | "DENIED" | "COMPLETED"; resolvedBy: string },
  ) {
    return prisma.privacyRequest.update({
      where: { id },
      data: { status: input.status, resolvedBy: input.resolvedBy, resolvedAt: new Date() },
    });
  },

  async findById(id: string) {
    return prisma.privacyRequest.findUnique({ where: { id } });
  },
};
