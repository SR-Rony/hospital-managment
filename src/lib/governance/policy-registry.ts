import type { GovernanceLevel, GovernancePolicyRegistry } from "./types";
import { classify } from "./data-classification";

/**
 * The policy registry: maps (resourceType, action) -> A | B. Per the
 * approved Phase 0 revision (Section 3), this is a single, centrally
 * reviewed table — individual features cannot locally decide "this is
 * standard, not governed." A HIGHLY_SENSITIVE_HEALTHCARE resource/action
 * defaults to Level B unless explicitly listed here as A.
 *
 * v1 is code-level config (not a DB table with a UI editor) since
 * changing it requires a code review either way and no resource yet needs
 * runtime reconfiguration — the `governance.policy.view` permission
 * (already in the Phase 1 catalog) gates a read-only admin view of this
 * registry (`/dashboard/governance`), and `governance.policy.update`
 * exists in the catalog for when a DB-backed version is warranted.
 */
const REGISTRY: Record<string, GovernanceLevel> = {
  // Level A — low-risk, standard authorization is sufficient.
  "patient.view": "A",
  "user.view": "A",
  "department.view": "A",
  "facility.view": "A",

  // Level B — sensitive/high-risk, full governance pipeline required.
  "patient.export": "B",
  "patient.delete": "B",
  "patient.merge": "B",
  "privacy_request.create": "B",
  "privacy_request.approve": "B",
  "consent.update": "B",
  "break_glass.activate": "B",
  "role.permissions.update": "B",
  "user.role.assign": "B",
  "user.suspend": "B",
};

/**
 * Default level for a (resourceType, action) pair not explicitly listed:
 * HIGHLY_SENSITIVE_HEALTHCARE resources default to B; everything else
 * defaults to A. This is the safety net the approved architecture
 * requires — an unregistered sensitive resource never silently falls
 * through to the cheap path.
 */
export const policyRegistry: GovernancePolicyRegistry = {
  levelFor(resourceType: string, action: string): GovernanceLevel {
    const key = `${resourceType}.${action}`;
    if (key in REGISTRY) {
      return REGISTRY[key] as GovernanceLevel;
    }
    return classify(resourceType) === "HIGHLY_SENSITIVE_HEALTHCARE" ? "B" : "A";
  },

  classificationFor(resourceType: string) {
    return classify(resourceType);
  },
};

/** Read-only snapshot for the admin governance registry view. */
export function listRegistryEntries(): { key: string; level: GovernanceLevel }[] {
  return Object.entries(REGISTRY).map(([key, level]) => ({ key, level }));
}
