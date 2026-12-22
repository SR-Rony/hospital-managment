import { PortalShell } from "@/components/layouts/portal-shell";
import { requirePortalAccess } from "@/lib/permissions/require-portal";

export default async function Layout({ children }: { children: React.ReactNode }) {
  // Real authorization gate: authentication + role-based portal access.
  // See requirePortalAccess()'s doc comment for exactly what this does
  // and does not cover.
  await requirePortalAccess("laboratory");
  return <PortalShell portalKey="laboratory">{children}</PortalShell>;
}
