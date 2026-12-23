"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UPLOAD_CONSTRAINTS } from "@/config/constants";
import { cn } from "@/lib/utils";

export interface UploadedImageResult {
  imagePath: string;
  previewUrl: string | null;
  fileName: string;
}

interface ImageUploaderProps {
  multiple?: boolean;
  label?: string;
  onUploaded: (results: UploadedImageResult[]) => void;
  disabled?: boolean;
  className?: string;
}

export function ImageUploader({
  multiple = true,
  label = "Upload garment photo",
  onUploaded,
  disabled = false,
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || disabled) return;
    setError(null);

    const files = Array.from(fileList).slice(
      0,
      multiple ? UPLOAD_CONSTRAINTS.maxFilesPerBatch : 1
    );

    for (const file of files) {
      if (
        !UPLOAD_CONSTRAINTS.acceptedMimeTypes.includes(
          file.type as (typeof UPLOAD_CONSTRAINTS.acceptedMimeTypes)[number]
        )
      ) {
        setError("Upload JPEG, PNG, WebP, or AVIF images only.");
        return;
      }
      if (file.size > UPLOAD_CONSTRAINTS.maxFileSizeBytes) {
        setError(`"${file.name}" exceeds the 8 MB limit.`);
        return;
      }
    }

    const objectUrls = files.map((file) => URL.createObjectURL(file));
    setPreviews(objectUrls);
    setUploading(true);

    const uploaded: UploadedImageResult[] = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i]!;
        setProgressText(
          `Uploading ${i + 1} of ${files.length}...`
        );
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/wardrobe/upload", {
          method: "POST",
          body: formData,
        });
        const json = (await res.json()) as {
          imagePath?: string;
          previewUrl?: string | null;
          error?: string;
        };
        if (!res.ok || !json.imagePath) {
          throw new Error(json.error || `Failed to upload ${file.name}.`);
        }
        uploaded.push({
          imagePath: json.imagePath,
          previewUrl: json.previewUrl ?? null,
          fileName: file.name,
        });
      }
      onUploaded(uploaded);
      setPreviews([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setProgressText("");
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      if (inputRef.current) inputRef.current.value = "";
      if (cameraRef.current) cameraRef.current.value = "";
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void processFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center transition-colors",
          dragging
            ? "border-olive bg-olive-soft/60"
            : "border-border-strong bg-white",
          disabled && "opacity-60"
        )}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-olive" />
            <p className="text-sm font-medium text-charcoal">{progressText}</p>
            {previews.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {previews.map((src) => (
                  <div
                    key={src}
                    className="relative h-16 w-12 overflow-hidden rounded-md border border-border"
                  >
                    <Image
                      src={src}
                      alt="Upload preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-beige text-charcoal">
              <Upload className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <p className="text-sm font-medium text-charcoal">{label}</p>
            <p className="mt-1 text-xs text-muted-text">
              JPEG, PNG, WebP, or AVIF up to 8 MB
              {multiple ? ` · up to ${UPLOAD_CONSTRAINTS.maxFilesPerBatch} at once` : ""}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
              >
                Choose from gallery
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => cameraRef.current?.click()}
              >
                <Camera className="h-3.5 w-3.5" />
                Use camera
              </Button>
            </div>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={UPLOAD_CONSTRAINTS.acceptedMimeTypes.join(",")}
          multiple={multiple}
          onChange={(e) => void processFiles(e.target.files)}
          className="sr-only"
          aria-label="Choose garment images from device"
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void processFiles(e.target.files)}
          className="sr-only"
          aria-label="Take garment photo with camera"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-md border border-danger/25 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss upload error"
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
