import { prisma } from "@/lib/db/client";

/**
 * Repository layer: the only layer permitted to import @prisma/client
 * (enforced by eslint.config.mjs). Returns Prisma models — callers
 * (services) are responsible for mapping to DTOs before anything crosses
 * back out to a Server Action / Route Handler / component.
 */
export const facilityRepository = {
  /**
   * v1 assumption (per approved Phase 0 revision): exactly one Organization
   * and one Facility exist. Patient self-registration attaches the new
   * user/patient to this facility. When true multi-facility support is
   * built, this becomes a facility-selection step instead of an implicit
   * lookup — flagged here so that transition point is easy to find.
   */
  async findDefault() {
    return prisma.facility.findFirst({ where: { deletedAt: null }, orderBy: { createdAt: "asc" } });
  },

  async findActiveWithDepartments(facilityId: string) {
    return prisma.facility.findFirst({
      where: { id: facilityId, deletedAt: null },
      include: { departments: { where: { deletedAt: null } }, organization: true },
    });
  },

  async listPublicDepartments(facilityId: string) {
    return prisma.department.findMany({
      where: { facilityId, deletedAt: null, isPublic: true },
      orderBy: { name: "asc" },
    });
  },
};
