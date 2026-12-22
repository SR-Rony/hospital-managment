import { logger } from "@/lib/observability/logger";
import { isProduction } from "@/config/runtime";

export interface EmailMessage {
  to: string;
  subject: string;
  /** Plain-text body. HTML templates are added when a real provider/templating system lands in Phase 16. */
  text: string;
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}

/**
 * Development email provider: logs the message instead of sending it.
 * This is what lets Phase 3's email-verification and password-reset flows
 * be genuinely end-to-end testable (the "sent" link is visible in the
 * server log) without standing up a real email provider, which is Phase
 * 16's job. Swap for a real provider (SES, Postmark, etc.) behind this
 * same interface — no call site changes required.
 */
export class ConsoleEmailProvider implements EmailProvider {
  async send(message: EmailMessage): Promise<void> {
    if (isProduction) {
      // A production deployment must configure a real provider before Phase 3's
      // flows are usable end-to-end; failing loudly here is safer than silently
      // discarding a password-reset email.
      throw new Error(
        "No production email provider configured. ConsoleEmailProvider must not be used in production.",
      );
    }
    logger.info("Email (dev provider — not actually sent)", {
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  }
}

export const emailProvider: EmailProvider = new ConsoleEmailProvider();
