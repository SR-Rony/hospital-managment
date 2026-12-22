"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreVertical, ShieldCheck, UserX, UserCheck } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toaster";
import { useRouter } from "@/i18n/navigation";
import { suspendUserAction, reactivateUserAction } from "@/server/actions/rbac.actions";
import { UserRoleDialog } from "./user-role-dialog";
import type { UserSummaryDTO } from "@/server/dtos/rbac.dto";

interface RoleOption {
  id: string;
  key: string;
  name: string;
}

function statusVariant(status: string) {
  if (status === "ACTIVE") return "success" as const;
  if (status === "SUSPENDED") return "destructive" as const;
  return "secondary" as const;
}

export function UsersTable({
  users,
  allRoles,
}: {
  users: UserSummaryDTO[];
  allRoles: RoleOption[];
}) {
  const router = useRouter();
  const [roleDialogUser, setRoleDialogUser] = React.useState<UserSummaryDTO | null>(null);

  async function handleSuspend(userId: string) {
    const result = await suspendUserAction({ userId });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("User suspended");
    router.refresh();
  }

  async function handleReactivate(userId: string) {
    const result = await reactivateUserAction({ userId });
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("User reactivated");
    router.refresh();
  }

  const columns: ColumnDef<UserSummaryDTO>[] = [
    { accessorKey: "fullName", header: "Name" },
    { accessorKey: "email", header: "Email" },
    {
      id: "roles",
      header: "Roles",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.roles.length === 0 ? (
            <span className="text-xs text-muted-foreground">No roles</span>
          ) : (
            row.original.roles.map((r) => (
              <Badge key={r.id} variant="secondary">
                {r.name}
              </Badge>
            ))
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="User actions">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setRoleDialogUser(row.original)}>
              <ShieldCheck className="size-4" /> Manage roles
            </DropdownMenuItem>
            {row.original.status === "SUSPENDED" ? (
              <DropdownMenuItem onClick={() => handleReactivate(row.original.id)}>
                <UserCheck className="size-4" /> Reactivate
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => handleSuspend(row.original.id)}>
                <UserX className="size-4" /> Suspend
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={users}
        searchKey="fullName"
        searchPlaceholder="Search by name..."
        emptyTitle="No users found"
        emptyDescription="Users appear here once they register or are provisioned."
      />
      {roleDialogUser ? (
        <UserRoleDialog
          user={roleDialogUser}
          allRoles={allRoles}
          open={!!roleDialogUser}
          onOpenChange={(open) => !open && setRoleDialogUser(null)}
        />
      ) : null}
    </>
  );
}
