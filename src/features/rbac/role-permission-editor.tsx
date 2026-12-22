"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { toast } from "@/components/ui/toaster";
import { useRouter } from "@/i18n/navigation";
import { updateRolePermissionsAction } from "@/server/actions/rbac.actions";
import type { RoleDTO, PermissionDTO } from "@/server/dtos/rbac.dto";
import { Loader2, Lock } from "lucide-react";

/** Groups permissions by resource so the checkbox list reads as sections, not one flat list. */
function groupByResource(permissions: PermissionDTO[]) {
  const groups = new Map<string, PermissionDTO[]>();
  for (const p of permissions) {
    const list = groups.get(p.resource) ?? [];
    list.push(p);
    groups.set(p.resource, list);
  }
  return groups;
}

export function RolePermissionEditor({
  role,
  allPermissions,
  canManage,
}: {
  role: RoleDTO;
  allPermissions: PermissionDTO[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<Set<string>>(new Set(role.permissionIds));
  const [isPending, startTransition] = React.useTransition();
  const isSuperAdmin = role.key === "SUPER_ADMIN";
  const locked = isSuperAdmin || !canManage;
  const grouped = groupByResource(allPermissions);

  function toggle(permissionId: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(permissionId);
      else next.delete(permissionId);
      return next;
    });
  }

  function save() {
    startTransition(async () => {
      const result = await updateRolePermissionsAction({
        roleId: role.id,
        permissionIds: Array.from(selected),
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`${role.name} permissions updated`);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{role.name}</CardTitle>
            <CardDescription>{role.description ?? role.key}</CardDescription>
          </div>
          {isSuperAdmin ? (
            <Badge variant="outline" className="gap-1">
              <Lock className="size-3" /> Not editable
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {Array.from(grouped.entries()).map(([resource, permissions]) => (
          <div key={resource} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {resource}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`perm-${role.id}-${permission.id}`}
                    checked={selected.has(permission.id)}
                    disabled={locked}
                    onCheckedChange={(checked) => toggle(permission.id, checked === true)}
                  />
                  <Label
                    htmlFor={`perm-${role.id}-${permission.id}`}
                    className="cursor-pointer text-sm font-normal"
                  >
                    {permission.action}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
      {!locked ? (
        <CardFooter>
          <Button onClick={save} disabled={isPending}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Save changes
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
