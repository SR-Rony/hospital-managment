import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  Pill,
  FlaskConical,
  ScanLine,
  BedDouble,
  Receipt,
  Bell,
  MessageSquare,
  Settings,
  ShieldCheck,
  ClipboardList,
  Stethoscope,
  HeartPulse,
} from "lucide-react";

export interface PortalNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface PortalConfig {
  key: string;
  label: string;
  basePath: string;
  navItems: PortalNavItem[];
}

/**
 * Navigation per portal. Only Overview items are functional in Phase 1 —
 * the remaining links establish the information architecture each portal
 * will be built out against in its dedicated phase, and currently render
 * the shared "coming soon" placeholder rather than a broken route.
 */
export type PortalKey =
  | "admin"
  | "doctor"
  | "patient"
  | "nurse"
  | "reception"
  | "pharmacy"
  | "laboratory"
  | "radiology"
  | "accounting";

/**
 * Maps a role to its home portal. Used right after login to route the
 * actor somewhere sensible. A user with multiple roles goes to the
 * highest-priority match in this list (e.g. SUPER_ADMIN + DOCTOR lands in
 * the admin portal). This is purely a "where do I land after signing in"
 * convenience — it does not grant access; see PORTAL_ALLOWED_ROLES below
 * for the actual enforcement matrix.
 */
const ROLE_TO_PORTAL: [RoleKeyForPortal, PortalKey][] = [
  ["SUPER_ADMIN", "admin"],
  ["ADMIN", "admin"],
  ["SECURITY_ADMIN", "admin"],
  ["DOCTOR", "doctor"],
  ["NURSE", "nurse"],
  ["RECEPTIONIST", "reception"],
  ["PHARMACIST", "pharmacy"],
  ["LAB_TECHNICIAN", "laboratory"],
  ["RADIOLOGY_TECHNICIAN", "radiology"],
  ["ACCOUNTANT", "accounting"],
  ["HR", "admin"],
  ["STAFF", "admin"],
  ["PATIENT", "patient"],
];

type RoleKeyForPortal = string;

export function resolvePortalPathForRoles(roles: string[]): string {
  for (const [role, portal] of ROLE_TO_PORTAL) {
    if (roles.includes(role)) {
      return PORTAL_CONFIG[portal].basePath;
    }
  }
  return "/patient";
}

export const PORTAL_CONFIG: Record<PortalKey, PortalConfig> = {
  admin: {
    key: "admin",
    label: "Admin",
    basePath: "/dashboard",
    navItems: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Patients", href: "/dashboard/patients", icon: Users },
      { label: "Doctors & Staff", href: "/dashboard/staff", icon: Stethoscope },
      { label: "Appointments", href: "/dashboard/appointments", icon: CalendarDays },
      { label: "Billing", href: "/dashboard/billing", icon: Receipt },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
      { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ShieldCheck },
      { label: "Privacy Requests", href: "/dashboard/privacy-requests", icon: FileText },
      { label: "Governance", href: "/dashboard/governance", icon: ShieldCheck },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
  doctor: {
    key: "doctor",
    label: "Doctor",
    basePath: "/doctor",
    navItems: [
      { label: "Overview", href: "/doctor", icon: LayoutDashboard },
      { label: "My Patients", href: "/doctor/patients", icon: Users },
      { label: "Appointments", href: "/doctor/appointments", icon: CalendarDays },
      { label: "Prescriptions", href: "/doctor/prescriptions", icon: Pill },
      { label: "Lab Orders", href: "/doctor/lab-orders", icon: FlaskConical },
      { label: "Messages", href: "/doctor/messages", icon: MessageSquare },
    ],
  },
  patient: {
    key: "patient",
    label: "Patient",
    basePath: "/patient",
    navItems: [
      { label: "Overview", href: "/patient", icon: LayoutDashboard },
      { label: "Appointments", href: "/patient/appointments", icon: CalendarDays },
      { label: "Medical Records", href: "/patient/records", icon: FileText },
      { label: "Prescriptions", href: "/patient/prescriptions", icon: Pill },
      { label: "Billing", href: "/patient/billing", icon: Receipt },
      { label: "Messages", href: "/patient/messages", icon: MessageSquare },
      { label: "Security", href: "/patient/security", icon: ShieldCheck },
      { label: "Consent", href: "/patient/consent", icon: ClipboardList },
      { label: "Privacy", href: "/patient/privacy", icon: FileText },
    ],
  },
  nurse: {
    key: "nurse",
    label: "Nurse",
    basePath: "/nurse",
    navItems: [
      { label: "Overview", href: "/nurse", icon: LayoutDashboard },
      { label: "Assigned Patients", href: "/nurse/patients", icon: Users },
      { label: "Vitals", href: "/nurse/vitals", icon: HeartPulse },
      { label: "Care Tasks", href: "/nurse/tasks", icon: ClipboardList },
      { label: "Admissions", href: "/nurse/admissions", icon: BedDouble },
    ],
  },
  reception: {
    key: "reception",
    label: "Reception",
    basePath: "/reception",
    navItems: [
      { label: "Overview", href: "/reception", icon: LayoutDashboard },
      { label: "Patient Registration", href: "/reception/registration", icon: Users },
      { label: "Appointments", href: "/reception/appointments", icon: CalendarDays },
      { label: "Check-in / Check-out", href: "/reception/check-in", icon: ClipboardList },
    ],
  },
  pharmacy: {
    key: "pharmacy",
    label: "Pharmacy",
    basePath: "/pharmacy",
    navItems: [
      { label: "Overview", href: "/pharmacy", icon: LayoutDashboard },
      { label: "Prescriptions", href: "/pharmacy/prescriptions", icon: Pill },
      { label: "Inventory", href: "/pharmacy/inventory", icon: ClipboardList },
    ],
  },
  laboratory: {
    key: "laboratory",
    label: "Laboratory",
    basePath: "/laboratory",
    navItems: [
      { label: "Overview", href: "/laboratory", icon: LayoutDashboard },
      { label: "Lab Orders", href: "/laboratory/orders", icon: FlaskConical },
      { label: "Results", href: "/laboratory/results", icon: FileText },
    ],
  },
  radiology: {
    key: "radiology",
    label: "Radiology",
    basePath: "/radiology",
    navItems: [
      { label: "Overview", href: "/radiology", icon: LayoutDashboard },
      { label: "Radiology Orders", href: "/radiology/orders", icon: ScanLine },
      { label: "Reports", href: "/radiology/reports", icon: FileText },
    ],
  },
  accounting: {
    key: "accounting",
    label: "Accounting",
    basePath: "/accounting",
    navItems: [
      { label: "Overview", href: "/accounting", icon: LayoutDashboard },
      { label: "Invoices", href: "/accounting/invoices", icon: Receipt },
      { label: "Payments", href: "/accounting/payments", icon: Receipt },
    ],
  },
};

/**
 * Portal-level access control matrix — the real enforcement, checked
 * server-side by `requirePortalAccess()` (src/lib/permissions/require-portal.ts)
 * in every portal layout. Least-privilege by default: each portal is
 * reachable only by its designated staff/patient role(s), plus
 * SUPER_ADMIN (org-wide support/oversight access — itself logged as a
 * PORTAL_ACCESS_DENIED-adjacent event trail via ordinary login/activity
 * logging, not a silent bypass). ADMIN and SECURITY_ADMIN are scoped to
 * the admin portal only, not granted blanket access to clinical portals —
 * an admin needing to review clinical data does so through the admin
 * portal's own (future) oversight views, not by impersonating portal
 * access.
 *
 * This is a documented assumption (least-privilege default) rather than
 * an explicit requirement from the master prompt, which left "who sees
 * which portal" unspecified — flagged per the "ambiguous requirement"
 * engineering rule.
 */
export const PORTAL_ALLOWED_ROLES: Record<PortalKey, string[]> = {
  admin: ["SUPER_ADMIN", "ADMIN", "SECURITY_ADMIN"],
  doctor: ["SUPER_ADMIN", "DOCTOR"],
  patient: ["SUPER_ADMIN", "PATIENT"],
  nurse: ["SUPER_ADMIN", "NURSE"],
  reception: ["SUPER_ADMIN", "RECEPTIONIST"],
  pharmacy: ["SUPER_ADMIN", "PHARMACIST"],
  laboratory: ["SUPER_ADMIN", "LAB_TECHNICIAN"],
  radiology: ["SUPER_ADMIN", "RADIOLOGY_TECHNICIAN"],
  accounting: ["SUPER_ADMIN", "ACCOUNTANT"],
};

export function isRoleAllowedForPortal(portal: PortalKey, roles: string[]): boolean {
  return PORTAL_ALLOWED_ROLES[portal].some((allowed) => roles.includes(allowed));
}
