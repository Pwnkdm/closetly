import "server-only";
import { Resend } from "resend";
import { isResendConfigured } from "@/lib/env";

export async function sendWelcomeEmail(params: {
  to: string;
  name?: string | null;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  if (!isResendConfigured()) {
    return { sent: false, skipped: true };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL || "Closetly <hello@example.com>";
  const greeting = params.name ? `Hello ${params.name},` : "Hello,";

  try {
    await resend.emails.send({
      from,
      to: params.to,
      subject: "Welcome to Closetly — Your private digital wardrobe",
      text: `${greeting}\n\nWelcome to Closetly. Start by uploading a few pieces you already wear and let your personal AI stylist build combinations tailored to your style and weather.\n\nWarmly,\nThe Closetly Team`,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Resend welcome email error]", err);
    return { sent: false };
  }
}
