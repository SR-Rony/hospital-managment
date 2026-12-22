/**
 * DTOs for facility/department data. This resource is PUBLIC/INTERNAL
 * classified (no HIGHLY_SENSITIVE_HEALTHCARE fields), so a single DTO
 * shape is sufficient — contrast with Patient, which will need
 * Administrative/Clinical/Billing DTO variants (Phase 7) per the approved
 * field-classification model.
 */
export interface DepartmentDTO {
  id: string;
  name: string;
  slug: string;
}

export interface FacilityDTO {
  id: string;
  name: string;
  slug: string;
  timezone: string;
  organizationName: string;
  departments: DepartmentDTO[];
}
