import type { ConsentPurpose, ConsentStatus } from "./consent-types";

export interface ConsentRecord {
  purpose: ConsentPurpose;
  status: ConsentStatus;
}

const PURPOSES_REQUIRING_EXPLICIT_CONSENT: ConsentPurpose[] = [
  "DATA_SHARING_INSURER",
  "RESEARCH",
  "MARKETING_COMMUNICATIONS",
];

/**
 * Evaluates whether a given purpose is consented, given the patient's
 * current consent records. Per the approved Phase 0 consent strategy:
 * absence of an explicit GRANTED record for a purpose that requires one
 * defaults to NOT consented — never assumed-yes. TREATMENT is the one
 * purpose that doesn't require explicit consent (a patient registering
 * and being treated implies consent to the treatment relationship itself;
 * revisit if a jurisdiction-specific requirement says otherwise).
 */
export function isConsented(purpose: ConsentPurpose, records: ConsentRecord[]): boolean {
  if (!PURPOSES_REQUIRING_EXPLICIT_CONSENT.includes(purpose)) {
    return true;
  }
  const record = records.find((r) => r.purpose === purpose);
  return record?.status === "GRANTED";
}

export function requiresExplicitConsent(purpose: ConsentPurpose): boolean {
  return PURPOSES_REQUIRING_EXPLICIT_CONSENT.includes(purpose);
}
