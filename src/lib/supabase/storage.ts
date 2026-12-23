import "server-only";
import { createSupabaseServerClient } from "./server";
import { createSupabaseAdminClient } from "./admin";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { safeStoragePathSegment } from "@/lib/utils";

export function buildOwnedStoragePath(userId: string, filename: string): string {
  const extMatch = filename.toLowerCase().match(/\.(jpe?g|png|webp|avif)$/);
  const ext = extMatch ? extMatch[1] : "jpg";
  const safeUser = safeStoragePathSegment(userId);
  const randomId = crypto.randomUUID();
  return `${safeUser}/${randomId}.${ext}`;
}

export function assertPathOwnedByUser(storagePath: string, userId: string): boolean {
  const normalized = storagePath.replace(/^\/+/, "");
  if (normalized.includes("..") || normalized.includes("\\")) {
    return false;
  }
  return normalized.startsWith(`${safeStoragePathSegment(userId)}/`);
}

export async function createSignedImageUrls(
  paths: string[],
  userId: string,
  bucket: string = UPLOAD_CONSTRAINTS.storageBucket
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const ownedPaths = Array.from(
    new Set(paths.filter((p) => p && assertPathOwnedByUser(p, userId)))
  );
  if (ownedPaths.length === 0) return result;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return result;

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrls(ownedPaths, UPLOAD_CONSTRAINTS.signedUrlExpirySeconds);

  if (error || !data) {
    return result;
  }

  for (const entry of data) {
    if (entry.path && entry.signedUrl) {
      result.set(entry.path, entry.signedUrl);
    }
  }
  return result;
}

export async function deleteUserStorageFolder(
  userId: string,
  bucket: string
): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  const prefix = safeStoragePathSegment(userId);
  const { data: files } = await admin.storage.from(bucket).list(prefix, {
    limit: 1000,
  });
  if (!files || files.length === 0) return;
  const paths = files.map((file) => `${prefix}/${file.name}`);
  await admin.storage.from(bucket).remove(paths);
}
