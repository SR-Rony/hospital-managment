import { userRepository } from "@/server/repositories/user.repository";
import { sessionRepository } from "@/server/repositories/session.repository";
import { verificationTokenRepository } from "@/server/repositories/verification-token.repository";
import { securityEventRepository } from "@/server/repositories/security-event.repository";
import { roleRepository } from "@/server/repositories/role.repository";
import { facilityRepository } from "@/server/repositories/facility.repository";
import { hashPassword, verifyPassword, isPasswordStrongEnough } from "@/lib/auth/password";
import { generateSecureToken, hashToken } from "@/lib/auth/tokens";
import { isLocked, afterFailedAttempt, afterSuccessfulLogin } from "@/lib/auth/lockout-policy";
import { emailProvider } from "@/lib/email/provider";
import { AuthenticationError, ConflictError, ValidationError, NotFoundError } from "@/lib/errors";
import { env } from "@/config/env";
import { logger } from "@/lib/observability/logger";

const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

function generatePatientNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PT-${stamp}-${random}`;
}

export const authService = {
  /**
   * Public self-registration creates a PATIENT account only. Staff
   * accounts (Doctor/Nurse/Receptionist/etc.) are provisioned by an
   * administrator, not self-registered — a documented assumption per the
   * "ambiguous requirement" engineering rule: a hospital's clinical staff
   * shouldn't be able to grant themselves clinical access by filling out a
   * public form. Admin-side staff provisioning is built in Phase 7/8.
   */
  async register(input: { email: string; password: string; fullName: string; phone?: string }) {
    if (!isPasswordStrongEnough(input.password)) {
      throw new ValidationError("Password must be at least 10 characters long.");
    }

    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      // Deliberately generic message — do not reveal whether the email is
      // registered (user-enumeration prevention), same principle applied
      // to requestPasswordReset below.
      throw new ConflictError("Unable to create an account with these details.");
    }

    const [passwordHash, patientRole, facility] = await Promise.all([
      hashPassword(input.password),
      roleRepository.findByKey("PATIENT"),
      facilityRepository.findDefault(),
    ]);

    if (!patientRole || !facility) {
      // Indicates the database hasn't been seeded (see prisma/seed.ts) —
      // a configuration problem, not a user input problem.
      logger.error("Registration failed: missing seeded PATIENT role or default facility");
      throw new ValidationError("Registration is temporarily unavailable. Please try again later.");
    }

    const { user } = await userRepository.createPatientUser({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      phone: input.phone,
      facilityId: facility.id,
      patientRoleId: patientRole.id,
      patientNumber: generatePatientNumber(),
    });

    await authService.issueEmailVerificationToken(user.id, user.email);

    return { userId: user.id };
  },

  async issueEmailVerificationToken(userId: string, email: string) {
    await verificationTokenRepository.invalidateOutstanding(userId, "EMAIL_VERIFICATION");
    const token = generateSecureToken();
    await verificationTokenRepository.create({
      userId,
      tokenHash: hashToken(token),
      type: "EMAIL_VERIFICATION",
      expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS),
    });

    const verifyUrl = `${env.APP_URL}/en/verify?token=${token}`;
    await emailProvider.send({
      to: email,
      subject: "Verify your email — Prantik Hospital",
      text: `Welcome to Prantik Hospital. Verify your email address by visiting: ${verifyUrl}\n\nThis link expires in 24 hours.`,
    });
  },

  async verifyEmail(token: string) {
    const record = await verificationTokenRepository.findValidByHash(
      hashToken(token),
      "EMAIL_VERIFICATION",
    );
    if (!record) {
      throw new ValidationError("This verification link is invalid or has expired.");
    }

    await verificationTokenRepository.consume(record.id);
    await userRepository.markEmailVerified(record.userId);
    await securityEventRepository.record({ userId: record.userId, type: "EMAIL_VERIFIED" });

    return { userId: record.userId };
  },

  /**
   * Returns the authenticated user's id on success. Throws
   * AuthenticationError on any failure — the error message is deliberately
   * generic ("invalid email or password") regardless of whether the email
   * exists, the password is wrong, or the account is locked, to avoid
   * leaking account existence. The one exception is a locked account,
   * where telling the genuine owner to wait is more useful than harmful
   * (an attacker gains little from knowing lockout is active, since
   * they've already failed enough attempts to trigger it).
   */
  async login(input: { email: string; password: string } & RequestMeta) {
    const user = await userRepository.findByEmail(input.email);

    if (!user) {
      await securityEventRepository.record({
        type: "LOGIN_FAILED",
        ip: input.ip,
        userAgent: input.userAgent,
        metadata: { reason: "no_such_user", email: input.email },
      });
      throw new AuthenticationError("Invalid email or password.");
    }

    if (
      isLocked({ failedLoginAttempts: user.failedLoginAttempts, lockedUntil: user.lockedUntil })
    ) {
      await securityEventRepository.record({
        userId: user.id,
        type: "LOGIN_FAILED",
        ip: input.ip,
        userAgent: input.userAgent,
        metadata: { reason: "account_locked" },
      });
      throw new AuthenticationError(
        "This account is temporarily locked due to repeated failed sign-in attempts. Try again later.",
      );
    }

    const passwordOk = await verifyPassword(user.passwordHash, input.password);

    if (!passwordOk) {
      const next = afterFailedAttempt({
        failedLoginAttempts: user.failedLoginAttempts,
        lockedUntil: user.lockedUntil,
      });
      await userRepository.updateLockoutState(user.id, next);
      await securityEventRepository.record({
        userId: user.id,
        type: next.lockedUntil ? "ACCOUNT_LOCKED" : "LOGIN_FAILED",
        ip: input.ip,
        userAgent: input.userAgent,
      });
      throw new AuthenticationError("Invalid email or password.");
    }

    if (user.status === "SUSPENDED") {
      await securityEventRepository.record({
        userId: user.id,
        type: "LOGIN_FAILED",
        ip: input.ip,
        userAgent: input.userAgent,
        metadata: { reason: "account_suspended" },
      });
      throw new AuthenticationError("This account has been suspended. Contact support for help.");
    }

    await userRepository.updateLockoutState(user.id, afterSuccessfulLogin());
    await securityEventRepository.record({
      userId: user.id,
      type: "LOGIN_SUCCEEDED",
      ip: input.ip,
      userAgent: input.userAgent,
    });

    return { userId: user.id, status: user.status };
  },

  async logout(userId: string | undefined, meta: RequestMeta) {
    await securityEventRepository.record({
      userId,
      type: "LOGOUT",
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
  },

  /**
   * Always resolves successfully regardless of whether the email exists —
   * the caller (Server Action) always shows the same "if an account
   * exists, we've sent a link" message. This is the standard mitigation
   * for account-enumeration via password reset.
   */
  async requestPasswordReset(email: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return;
    }

    await verificationTokenRepository.invalidateOutstanding(user.id, "PASSWORD_RESET");
    const token = generateSecureToken();
    await verificationTokenRepository.create({
      userId: user.id,
      tokenHash: hashToken(token),
      type: "PASSWORD_RESET",
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    });

    const resetUrl = `${env.APP_URL}/en/reset-password?token=${token}`;
    await emailProvider.send({
      to: user.email,
      subject: "Reset your password — Prantik Hospital",
      text: `A password reset was requested for your account. Reset it by visiting: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can safely ignore this email.`,
    });

    await securityEventRepository.record({ userId: user.id, type: "PASSWORD_RESET_REQUESTED" });
  },

  async resetPassword(token: string, newPassword: string) {
    if (!isPasswordStrongEnough(newPassword)) {
      throw new ValidationError("Password must be at least 10 characters long.");
    }

    const record = await verificationTokenRepository.findValidByHash(
      hashToken(token),
      "PASSWORD_RESET",
    );
    if (!record) {
      throw new ValidationError("This password reset link is invalid or has expired.");
    }

    const passwordHash = await hashPassword(newPassword);
    await verificationTokenRepository.consume(record.id);
    await userRepository.updatePasswordHash(record.userId, passwordHash);
    await userRepository.updateLockoutState(record.userId, {
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    await sessionRepository.revokeAllForUser(record.userId);
    await securityEventRepository.record({
      userId: record.userId,
      type: "PASSWORD_RESET_COMPLETED",
    });
    await securityEventRepository.record({ userId: record.userId, type: "ALL_SESSIONS_REVOKED" });

    return { userId: record.userId };
  },

  /** Authenticated change-password flow — requires the current password, unlike a reset. */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    currentSessionId?: string,
  ) {
    if (!isPasswordStrongEnough(newPassword)) {
      throw new ValidationError("Password must be at least 10 characters long.");
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const currentOk = await verifyPassword(user.passwordHash, currentPassword);
    if (!currentOk) {
      throw new AuthenticationError("Current password is incorrect.");
    }

    const passwordHash = await hashPassword(newPassword);
    await userRepository.updatePasswordHash(userId, passwordHash);
    // Revoke every other session — a password change is a strong signal to
    // invalidate any session an attacker (or a stale device) might hold,
    // while keeping the session that just made this change alive.
    await sessionRepository.revokeAllForUser(userId, currentSessionId);
    await securityEventRepository.record({ userId, type: "PASSWORD_CHANGED" });
  },
};
