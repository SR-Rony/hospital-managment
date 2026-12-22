import type { Metadata } from "next";
import { requireActor } from "@/lib/auth/session";
import { roleService } from "@/server/services/role.service";
import { RolePermissionEditor } from "@/features/rbac/role-permission-editor";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireActor();
  const [roles, permissions] = await Promise.all([
    roleService.listRoles(actor),
    roleService.listPermissions(actor),
  ]);
  const canManage = roleService.canManagePermissions(actor);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Roles</h1>
        <p className="text-muted-foreground">
          Review and adjust which permissions each role grants. Changes take effect immediately for
          every user holding that role.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {roles.map((role) => (
          <RolePermissionEditor
            key={role.id}
            role={role}
            allPermissions={permissions}
            canManage={canManage}
          />
        ))}
      </div>
    </div>
  );
}
