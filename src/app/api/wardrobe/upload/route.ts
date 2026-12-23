import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildOwnedStoragePath } from "@/lib/supabase/storage";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { AppError, handleApiError } from "@/lib/utils/api-error";

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    enforceRateLimit(`upload:${user.id}`, 20, 60_000);

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new AppError("Please select an image file to upload.", 400);
    }

    if (
      !UPLOAD_CONSTRAINTS.acceptedMimeTypes.includes(
        file.type as (typeof UPLOAD_CONSTRAINTS.acceptedMimeTypes)[number]
      )
    ) {
      throw new AppError(
        "Unsupported image format. Upload JPEG, PNG, WebP, or AVIF.",
        400,
        "INVALID_FILE_TYPE"
      );
    }

    if (file.size > UPLOAD_CONSTRAINTS.maxFileSizeBytes) {
      throw new AppError(
        "Image must be smaller than 8 MB.",
        400,
        "FILE_TOO_LARGE"
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppError("Storage is not configured.", 503);
    }

    const storagePath = buildOwnedStoragePath(user.id, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error } = await supabase.storage
      .from(UPLOAD_CONSTRAINTS.storageBucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new AppError(
        "Could not upload image to private storage.",
        500,
        "STORAGE_UPLOAD_FAILED"
      );
    }

    const { data: signed } = await supabase.storage
      .from(UPLOAD_CONSTRAINTS.storageBucket)
      .createSignedUrl(storagePath, UPLOAD_CONSTRAINTS.signedUrlExpirySeconds);

    return NextResponse.json(
      {
        imagePath: storagePath,
        previewUrl: signed?.signedUrl ?? null,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
