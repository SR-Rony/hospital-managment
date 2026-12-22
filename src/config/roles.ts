/**
 * Canonical role catalog.
 *
 * This is the single documented source of truth for system roles. The
 * database `Role` table is seeded from this list, but authorization code
 * must never branch on role KEY directly — always evaluate permissions via
 * `can()` (src/lib/permissions). Roles exist for UI grouping and as a
 * default permission bundle, not as the authorization mechanism itself.
 */
export const ROLE_KEYS = [
  "SUPER_ADMIN",
  "ADMIN",
  "DOCTOR",
  "NURSE",
  "PATIENT",
  "RECEPTIONIST",
  "PHARMACIST",
  "LAB_TECHNICIAN",
  "RADIOLOGY_TECHNICIAN",
  "ACCOUNTANT",
  "HR",
  "STAFF",
  "SECURITY_ADMIN",
] as const;

export type RoleKey = (typeof ROLE_KEYS)[number];

export const ROLE_CATALOG: Record<RoleKey, { name: string; description: string }> = {
  SUPER_ADMIN: {
    name: "Super Admin",
    description: "Full platform configuration and organization-level administration.",
  },
  ADMIN: {
    name: "Administrator",
    description: "Facility-level administration across most operational modules.",
  },
  DOCTOR: {
    name: "Doctor",
    description: "Clinical access to assigned/treating patients.",
  },
  NURSE: {
    name: "Nurse",
    description: "Clinical support access to assigned patients (ward/department scope).",
  },
  PATIENT: {
    name: "Patient",
    description: "Self-service access to the patient's own records.",
  },
  RECEPTIONIST: {
    name: "Receptionist",
    description: "Registration, scheduling, and check-in/out — administrative data only.",
  },
  PHARMACIST: {
    name: "Pharmacist",
    description: "Prescription dispensing and inventory management.",
  },
  LAB_TECHNICIAN: {
    name: "Lab Technician",
    description: "Sample processing and lab result entry for assigned orders.",
  },
  RADIOLOGY_TECHNICIAN: {
    name: "Radiology Technician",
    description: "Imaging study handling for assigned radiology orders.",
  },
  ACCOUNTANT: {
    name: "Accountant",
    description: "Billing, invoices, and payments — no clinical data access.",
  },
  HR: {
    name: "Human Resources",
    description: "Staff employment records — no clinical or patient data.",
  },
  STAFF: {
    name: "Staff",
    description: "Baseline authenticated-employee access.",
  },
  SECURITY_ADMIN: {
    name: "Security Admin",
    description: "Audit logs, security configuration, and role/permission management.",
  },
};
