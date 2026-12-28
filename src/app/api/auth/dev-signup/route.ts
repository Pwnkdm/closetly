import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validations";
import { AppError, handleApiError } from "@/lib/utils/api-error";

/**
 * Local development helper to create a pre-confirmed account when
 * Supabase's default email rate limit is exhausted.
 * Strictly disabled in production and unless SKIP_EMAIL_VERIFICATION=true.
 */
export async function POST(request: Request) {
  try {
    if (
      process.env.NODE_ENV === "production" ||
      process.env.SKIP_EMAIL_VERIFICATION !== "true"
    ) {
      throw new AppError(
        "Unverified signup bypass is disabled in this environment.",
        403,
        "BYPASS_DISABLED"
      );
    }

    const body = signupSchema.parse(await request.json());
    const admin = createSupabaseAdminClient();
    if (!admin) {
      throw new AppError(
        "SUPABASE_SECRET_KEY is required on the server to bypass email verification in development.",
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
