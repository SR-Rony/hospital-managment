import { facilityRepository } from "@/server/repositories/facility.repository";
import { NotFoundError } from "@/lib/errors";
import type { FacilityDTO } from "@/server/dtos/facility.dto";

/**
 * Service layer: orchestrates repository calls and maps results to DTOs.
 * This is the pattern every later feature service follows — see the
 * approved Phase 0 revision, Section 8 (API / Data Access Security).
 */
export const facilityService = {
  async getFacilityOverview(facilityId: string): Promise<FacilityDTO> {
    const facility = await facilityRepository.findActiveWithDepartments(facilityId);

    if (!facility) {
      throw new NotFoundError("Facility not found");
    }

    return {
      id: facility.id,
      name: facility.name,
      slug: facility.slug,
      timezone: facility.timezone,
      organizationName: facility.organization.name,
      departments: facility.departments.map((d: { id: string; name: string; slug: string }) => ({
        id: d.id,
        name: d.name,
        slug: d.slug,
      })),
    };
  },
};
