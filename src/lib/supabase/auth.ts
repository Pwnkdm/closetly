import "server-only";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "@/lib/env";
import { AppError } from "@/lib/utils/api-error";

export async function getAuthenticatedUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function requireUserOrRedirect(
  redirectPath = "/login"
): Promise<User> {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(redirectPath);
  }
  return user;
}

export async function requireApiUser(): Promise<User> {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      "Authentication service is not configured. Add Supabase credentials in your environment.",
      503,
      "SERVICE_UNCONFIGURED"
    );
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new AppError("Authentication required.", 401, "UNAUTHORIZED");
  }
  return user;
}
