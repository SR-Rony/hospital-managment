/**
 * Canonical permission catalog.
 *
 * Permission keys follow the "resource.action" convention. This list is
 * intentionally limited to Phase 1's foundational resources (users, roles,
 * permissions, settings, security/audit visibility). Feature phases add
 * their own resource permissions here as they are built — this file is the
 * single place that grows, not a pattern reinvented per feature.
 */
export const PERMISSION_CATALOG = [
  { key: "user.view", resource: "user", action: "view", description: "View user accounts" },
  { key: "user.create", resource: "user", action: "create", description: "Create user accounts" },
  { key: "user.update", resource: "user", action: "update", description: "Update user accounts" },
  {
    key: "user.suspend",
    resource: "user",
    action: "suspend",
    description: "Suspend user accounts",
  },
  {
    key: "user.assign_role",
    resource: "user",
    action: "assign_role",
    description: "Assign or revoke roles for a user account",
  },

  {
    key: "patient.view",
    resource: "patient",
    action: "view",
    description:
      "View a patient's administrative/identity record. Clinical sub-resources (medical records, prescriptions, etc.) are separate permissions added in their respective phases.",
  },
  {
    key: "patient.break_glass",
    resource: "patient",
    action: "break_glass",
    description: "Activate emergency (break-glass) access to a patient outside normal scope",
  },
  {
    key: "privacy_request.review",
    resource: "privacy_request",
    action: "review",
    description:
      "Approve, deny, or complete a patient's privacy request (data export/account deletion)",
  },

  { key: "role.view", resource: "role", action: "view", description: "View roles" },
  { key: "role.create", resource: "role", action: "create", description: "Create roles" },
  { key: "role.update", resource: "role", action: "update", description: "Update roles" },
  { key: "role.delete", resource: "role", action: "delete", description: "Delete roles" },

  {
    key: "permission.view",
    resource: "permission",
    action: "view",
    description: "View permissions",
  },
  {
    key: "permission.assign",
    resource: "permission",
    action: "assign",
    description: "Assign permissions to roles",
  },

  {
    key: "settings.view",
    resource: "settings",
    action: "view",
    description: "View system settings",
  },
  {
    key: "settings.update",
    resource: "settings",
    action: "update",
    description: "Update system settings",
  },

  {
    key: "security.audit.view",
    resource: "security",
    action: "audit.view",
    description: "View audit and security logs",
  },

  {
    key: "governance.policy.view",
    resource: "governance",
    action: "policy.view",
    description: "View governance policy registry",
  },
  {
    key: "governance.policy.update",
    resource: "governance",
    action: "policy.update",
    description: "Modify governance policy registry (Level A/B mapping)",
  },
] as const;

export type PermissionKey = (typeof PERMISSION_CATALOG)[number]["key"];

import type { RoleKey } from "@/config/roles";

/**
 * Default permission bundles per role, for seeding only.
 * This is a starting point, not a hardcoded authorization path — actual
 * grants live in the database (RolePermission) and are editable by
 * SUPER_ADMIN/SECURITY_ADMIN via role.update / permission.assign.
 *
 * Typed as `Record<RoleKey, ...>` (not `Record<string, ...>`) so a missing
 * entry for any declared role is a compile-time error, not something that
 * only a test can catch.
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<RoleKey, PermissionKey[]> = {
  SUPER_ADMIN: PERMISSION_CATALOG.map((p) => p.key),
  SECURITY_ADMIN: [
    "security.audit.view",
    "governance.policy.view",
    "governance.policy.update",
    "role.view",
    "permission.view",
    "user.view",
  ],
  ADMIN: [
    "user.view",
    "user.create",
    "user.update",
    "user.suspend",
    "user.assign_role",
    "patient.view",
    "privacy_request.review",
    "role.view",
    "role.update",
    "permission.view",
    "permission.assign",
    "settings.view",
    "settings.update",
  ],
  DOCTOR: ["user.view", "patient.view", "patient.break_glass"],
  NURSE: ["user.view", "patient.view", "patient.break_glass"],
  RECEPTIONIST: ["user.view", "patient.view"],
  PHARMACIST: [],
  LAB_TECHNICIAN: [],
  RADIOLOGY_TECHNICIAN: [],
  ACCOUNTANT: [],
  HR: ["user.view"],
  STAFF: [],
  PATIENT: [],
};
