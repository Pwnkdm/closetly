import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validations";
import { AppError, handleApiError } from "@/lib/utils/api-error";

/**
 * Creates a pre-confirmed user account when SKIP_EMAIL_VERIFICATION=true
 * is explicitly configured on the server (e.g. while SMTP/rate limits are unavailable).
 * Disabled whenever SKIP_EMAIL_VERIFICATION is unset or not "true".
 */
export async function POST(request: Request) {
  try {
    if (process.env.SKIP_EMAIL_VERIFICATION !== "true") {
      throw new AppError(
        "Direct signup without email verification is disabled.",
        403,
        "BYPASS_DISABLED"
      );
    }

    const body = signupSchema.parse(await request.json());
    const admin = createSupabaseAdminClient();
    if (!admin) {
      throw new AppError(
        "SUPABASE_SECRET_KEY is required on the server when SKIP_EMAIL_VERIFICATION=true.",
        503,
        "SERVICE_UNCONFIGURED"
      );
    }

    const { data, error } = await admin.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: true,
      user_metadata: { full_name: body.fullName },
    });

    if (error) {
      if (/already|registered|exists/i.test(error.message)) {
        throw new AppError(
          "An account with this email already exists. Please sign in instead.",
          409,
          "EMAIL_EXISTS"
        );
      }
      throw new AppError(error.message || "Could not create account.", 400);
    }

    return NextResponse.json({ userId: data.user.id }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
