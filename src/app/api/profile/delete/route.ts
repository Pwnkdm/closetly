import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { requireApiUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteUserStorageFolder } from "@/lib/supabase/storage";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { getDb } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function DELETE() {
  try {
    const user = await requireApiUser();
    const admin = createSupabaseAdminClient();
    if (!admin) {
      throw new AppError(
        "Account deletion requires SUPABASE_SERVICE_ROLE_KEY to be configured on the server.",
        503,
        "SERVICE_UNCONFIGURED"
      );
    }

    await deleteUserStorageFolder(user.id, UPLOAD_CONSTRAINTS.storageBucket);
    await deleteUserStorageFolder(user.id, UPLOAD_CONSTRAINTS.avatarBucket);

    const db = getDb();
    await db.delete(profiles).where(eq(profiles.id, user.id));

    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) {
      throw new AppError("Could not complete account deletion.", 500);
    }

    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
