"use server";

import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { authService } from "@/server/services/auth.service";
import {
  createSession,
  destroyCurrentSession,
  getClientMeta,
  getCurrentActor,
} from "@/lib/auth/session";
import { authRateLimiter } from "@/lib/security/rate-limit";
import { resolvePortalPathForRoles } from "@/config/portal-nav";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "@/features/auth/schemas";
import { ApplicationError } from "@/lib/errors";
import { logger } from "@/lib/observability/logger";

type ActionResult = { success: true } | { success: false; error: string };

function safeMessage(err: unknown, fallback: string): string {
  if (err instanceof ApplicationError) return err.message;
  logger.error("Unexpected error in auth action", {
    error: err instanceof Error ? err.message : String(err),
  });
  return fallback;
}

export async function registerAction(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const meta = await getClientMeta();
  const limitKey = `register:${meta.ip ?? "unknown"}`;
  const limit = await authRateLimiter.consume(limitKey);
  if (!limit.allowed) {
    return { success: false, error: "Too many attempts. Please try again later." };
  }

  try {
    await authService.register({
      email: parsed.data.email,
      password: parsed.data.password,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || undefined,
    });
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: safeMessage(err, "Unable to create your account. Please try again."),
    };
  }
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const meta = await getClientMeta();
  const limitKey = `login:${parsed.data.email}:${meta.ip ?? "unknown"}`;
  const limit = await authRateLimiter.consume(limitKey);
  if (!limit.allowed) {
    return { success: false, error: "Too many attempts. Please try again later." };
  }

  let destination = "/patient";
  try {
    const { userId } = await authService.login({
      email: parsed.data.email,
      password: parsed.data.password,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    await createSession(userId);
    const actor = await getCurrentActor();
    destination = resolvePortalPathForRoles(actor?.roles ?? []);
  } catch (err) {
    return { success: false, error: safeMessage(err, "Unable to sign in. Please try again.") };
  }

  const locale = await getLocale();
  redirect({ href: destination, locale });
  // Unreachable — redirect() always throws — but satisfies the ActionResult
  // return type without an unsafe cast.
  return { success: true };
}

export async function logoutAction(): Promise<void> {
  const actor = await getCurrentActor();
  const meta = await getClientMeta();
  await authService.logout(actor?.userId, meta);
  await destroyCurrentSession();
  const locale = await getLocale();
  redirect({ href: "/login", locale });
}

export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const meta = await getClientMeta();
  const limitKey = `forgot-password:${parsed.data.email}:${meta.ip ?? "unknown"}`;
  const limit = await authRateLimiter.consume(limitKey);
  if (!limit.allowed) {
    // Same generic success response even when rate-limited — never reveal
    // whether the throttle triggered because the email exists or not.
    return { success: true };
  }

  try {
    await authService.requestPasswordReset(parsed.data.email);
  } catch (err) {
    logger.error("requestPasswordReset failed", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // Always return success — see authService.requestPasswordReset for the
  // user-enumeration rationale.
  return { success: true };
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await authService.resetPassword(parsed.data.token, parsed.data.password);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: safeMessage(err, "Unable to reset your password. Please try again."),
    };
  }
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const actor = await getCurrentActor();
  if (!actor) {
    return { success: false, error: "You must be signed in to do this." };
  }

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await authService.changePassword(
      actor.userId,
      parsed.data.currentPassword,
      parsed.data.newPassword,
      actor.session.id,
    );
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: safeMessage(err, "Unable to change your password. Please try again."),
    };
  }
}
