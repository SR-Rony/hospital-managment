import { securityEventRepository } from "@/server/repositories/security-event.repository";

export interface SecurityEventDTO {
  id: string;
  type: string;
  createdAt: string;
  ip: string | null;
}

export const securityService = {
  async listRecentEvents(userId: string, limit = 10): Promise<SecurityEventDTO[]> {
    const events = await securityEventRepository.listForUser(userId, limit);
    return events.map((e) => ({
      id: e.id,
      type: e.type,
      createdAt: e.createdAt.toISOString(),
      ip: e.ip ?? null,
    }));
  },
};
