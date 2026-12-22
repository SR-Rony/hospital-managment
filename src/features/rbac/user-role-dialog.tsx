"use client";

import * as React from "react";
import { useRouter } from "@/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toaster";
import { assignUserRoleAction, revokeUserRoleAction } from "@/server/actions/rbac.actions";
import type { UserSummaryDTO } from "@/server/dtos/rbac.dto";

interface RoleOption {
  id: string;
  key: string;
  name: string;
}

export function UserRoleDialog({
  user,
  allRoles,
  open,
  onOpenChange,
}: {
  user: UserSummaryDTO;
  allRoles: RoleOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pendingRoleId, setPendingRoleId] = React.useState<string | null>(null);
  const assignedIds = new Set(user.roles.map((r) => r.id));

  async function toggleRole(role: RoleOption, checked: boolean) {
    setPendingRoleId(role.id);
    const action = checked ? assignUserRoleAction : revokeUserRoleAction;
    const result = await action({ userId: user.id, roleId: role.id });
    setPendingRoleId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(checked ? `${role.name} assigned` : `${role.name} removed`);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage roles</DialogTitle>
          <DialogDescription>
            {user.fullName} ({user.email})
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-80 space-y-3 overflow-y-auto">
          {allRoles.map((role) => (
            <div key={role.id} className="flex items-center gap-3">
              <Checkbox
                id={`role-${role.id}`}
                checked={assignedIds.has(role.id)}
                disabled={pendingRoleId === role.id}
                onCheckedChange={(checked) => toggleRole(role, checked === true)}
              />
              <Label htmlFor={`role-${role.id}`} className="flex-1 cursor-pointer font-normal">
                {role.name}
              </Label>
            </div>
          ))}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
