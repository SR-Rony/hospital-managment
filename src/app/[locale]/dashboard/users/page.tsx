import type { Metadata } from "next";
import { requireActor } from "@/lib/auth/session";
import { userManagementService } from "@/server/services/user-management.service";
import { roleService } from "@/server/services/role.service";
import { UsersTable } from "@/features/rbac/users-table";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const actor = await requireActor();
  const [users, roles] = await Promise.all([
    userManagementService.listUsers(actor),
    roleService.listRoles(actor),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Users</h1>
        <p className="text-muted-foreground">Manage accounts, roles, and account status.</p>
      </div>
      <UsersTable
        users={users}
        allRoles={roles.map((r) => ({ id: r.id, key: r.key, name: r.name }))}
      />
    </div>
  );
}
