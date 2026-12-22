import type { DataClassification } from "./types";

/**
 * Resource-level classification: the default classification for a
 * resource type as a whole. Used by the policy registry to decide A vs B
 * governance level, and as the fallback when no field-level entry exists.
 */
const RESOURCE_CLASSIFICATION: Record<string, DataClassification> = {
  // Public-site content
  department: "PUBLIC",
  facility: "PUBLIC",

  // Internal/operational
  role: "INTERNAL",
  permission: "INTERNAL",
  settings: "INTERNAL",
  security: "INTERNAL",
  governance: "INTERNAL",

  // Personal but not clinical
  user: "CONFIDENTIAL",
  patient: "CONFIDENTIAL",

  // Nothing HIGHLY_SENSITIVE_HEALTHCARE exists yet — Phase 7+ (medical
  // records, prescriptions, lab results, radiology) registers here when
  // built, e.g. `medical_record: "HIGHLY_SENSITIVE_HEALTHCARE"`.
};

/**
 * Field-level sensitivity metadata, per the approved Phase 0 revision
 * (Section 4): classification isn't just per-resource, individual fields
 * can be more sensitive than their parent resource's default. Drives DTO
 * shaping, masking, and export filtering — not encryption yet (that's a
 * later hardening step once real HIGHLY_SENSITIVE_HEALTHCARE fields
 * exist).
 */
const FIELD_CLASSIFICATION: Record<string, Record<string, DataClassification>> = {
  patient: {
    id: "INTERNAL",
    patientNumber: "CONFIDENTIAL",
    dateOfBirth: "CONFIDENTIAL",
    gender: "CONFIDENTIAL",
  },
  user: {
    id: "INTERNAL",
    email: "CONFIDENTIAL",
    phone: "CONFIDENTIAL",
    fullName: "CONFIDENTIAL",
    passwordHash: "HIGHLY_SENSITIVE_HEALTHCARE", // reused as "never expose" tier — see note below
  },
};

/**
 * classify() returns the resource-level default. Unknown resource types
 * default to the most conservative classification (HIGHLY_SENSITIVE_HEALTHCARE)
 * rather than PUBLIC — an unregistered resource should never be
 * accidentally treated as low-risk.
 */
export function classify(resourceType: string): DataClassification {
  return RESOURCE_CLASSIFICATION[resourceType] ?? "HIGHLY_SENSITIVE_HEALTHCARE";
}

export function classifyField(resourceType: string, field: string): DataClassification {
  return FIELD_CLASSIFICATION[resourceType]?.[field] ?? classify(resourceType);
}

/**
 * Note on passwordHash: it isn't clinical data, but reusing the
 * HIGHLY_SENSITIVE_HEALTHCARE tier here is a deliberate, pragmatic choice
 * for v1 rather than introducing a fifth classification level just for
 * "never-serializable secrets" — the practical effect (never appears in
 * any DTO, always Level-B-equivalent handling) is what matters, and no
 * DTO in this codebase ever includes passwordHash regardless (see
 * src/server/dtos/*, which are hand-written allow-lists, not derived from
 * this map). If a genuine field-classification-driven DTO generator is
 * built later, revisit this with a dedicated SECRET tier.
 */
