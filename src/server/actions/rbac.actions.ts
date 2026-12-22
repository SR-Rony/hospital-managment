"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireActor } from "@/lib/auth/session";
import { roleService } from "@/server/services/role.service";
import { userManagementService } from "@/server/services/user-management.service";
import { ApplicationError } from "@/lib/errors";
import { logger } from "@/lib/observability/logger";

type ActionResult = { success: true } | { success: false; error: string };

function safeMessage(err: unknown, fallback: string): string {
  if (err instanceof ApplicationError) return err.message;
  logger.error("Unexpected error in RBAC action", {
    error: err instanceof Error ? err.message : String(err),
  });
  return fallback;
}

const updateRolePermissionsSchema = z.object({
  roleId: z.string().min(1),
  permissionIds: z.array(z.string().min(1)),
});

export async function updateRolePermissionsAction(input: unknown): Promise<ActionResult> {
  const parsed = updateRolePermissionsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await roleService.updateRolePermissions(actor, parsed.data.roleId, parsed.data.permissionIds);
    revalidatePath("/dashboard/roles");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to update role permissions.") };
  }
}

const userRoleSchema = z.object({
  userId: z.string().min(1),
  roleId: z.string().min(1),
});

export async function assignUserRoleAction(input: unknown): Promise<ActionResult> {
  const parsed = userRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await userManagementService.assignRole(actor, parsed.data.userId, parsed.data.roleId);
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to assign role.") };
  }
}

export async function revokeUserRoleAction(input: unknown): Promise<ActionResult> {
  const parsed = userRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await userManagementService.revokeRole(actor, parsed.data.userId, parsed.data.roleId);
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to revoke role.") };
  }
}

const userIdSchema = z.object({ userId: z.string().min(1) });

export async function suspendUserAction(input: unknown): Promise<ActionResult> {
  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await userManagementService.suspendUser(actor, parsed.data.userId);
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to suspend user.") };
  }
}

export async function reactivateUserAction(input: unknown): Promise<ActionResult> {
  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const actor = await requireActor();
    await userManagementService.reactivateUser(actor, parsed.data.userId);
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to reactivate user.") };
  }
}
