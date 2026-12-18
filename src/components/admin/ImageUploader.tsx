"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_COUNT,
  MAX_IMAGE_SIZE_BYTES,
  PYTHON_IMAGES_BUCKET,
  sanitizeStorageFolder,
} from "@/lib/format";
import {
  isAllowedPythonImageUrl,
  mapStorageErrorMessage,
} from "@/lib/validation";

interface ImageUploaderProps {
  images: string[];
  codeId: string;
  onChange: (nextImages: string[]) => void;
  onNewUpload?: (uploadedUrl: string) => void;
  onRemoveImage?: (removedUrl: string) => void;
  disabled?: boolean;
}

function getFileExtension(file: File): string {
  switch (file.type) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default: {
      const parts = file.name.split(".");
      return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "jpg";
    }
  }
}

export function ImageUploader({
  images,
  codeId,
  onChange,
  onNewUpload,
  onRemoveImage,
  disabled = false,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const remainingSlots = MAX_IMAGE_COUNT - images.length;

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploadError(null);
    const selectedFiles = Array.from(fileList);

    if (selectedFiles.length > remainingSlots) {
      setUploadError(
        `Maksimal ${MAX_IMAGE_COUNT} foto per listing. Sisa slot saat ini: ${remainingSlots} foto.`,
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const allowedSet = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);
    for (const file of selectedFiles) {
      if (!allowedSet.has(file.type)) {
        setUploadError(
          `Format "${file.name}" tidak didukung. Gunakan file JPG, PNG, atau WebP.`,
        );
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setUploadError(
          `Ukuran "${file.name}" melebihi batas 5 MB. Kompres foto terlebih dahulu.`,
        );
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const folder = sanitizeStorageFolder(codeId);
      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        const ext = getFileExtension(file);
        const randomId = Math.random().toString(36).slice(2, 8);
        const filePath = `${folder}/${Date.now()}-${randomId}.${ext}`;

        const { error: uploadStorageError } = await supabase.storage
          .from(PYTHON_IMAGES_BUCKET)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadStorageError) {
          setUploadError(mapStorageErrorMessage(uploadStorageError));
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from(PYTHON_IMAGES_BUCKET).getPublicUrl(filePath);

        if (!isAllowedPythonImageUrl(publicUrl)) {
          setUploadError(
            "URL foto yang dihasilkan tidak valid. Periksa konfigurasi Supabase Storage.",
          );
          return;
        }

        uploadedUrls.push(publicUrl);
        onNewUpload?.(publicUrl);
      }

      onChange([...images, ...uploadedUrls]);
    } catch {
      setUploadError(
        "Gagal mengunggah foto ke penyimpanan. Periksa koneksi internet dan sesi login Anda.",
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleSetPrimary(index: number) {
    if (index === 0 || disabled || isUploading) return;
    const selected = images[index];
    const next = [selected, ...images.filter((_, i) => i !== index)];
    onChange(next);
  }

  function handleRemove(index: number) {
    if (disabled || isUploading) return;
    const removedUrl = images[index];
    const next = images.filter((_, i) => i !== index);
    onChange(next);
    onRemoveImage?.(removedUrl);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="block text-sm font-semibold text-brand-ink">
            Foto Ball Python <span className="text-red-600">*</span>
          </span>
          <span className="block text-xs text-brand-ink-muted">
            Unggah 1–{MAX_IMAGE_COUNT} foto (JPG/PNG/WebP, maks 5 MB/foto). Foto
            pertama menjadi foto utama katalog.
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-brand-surface px-2.5 py-1 text-xs font-bold text-brand-ink border border-brand-ink/15">
          {images.length} / {MAX_IMAGE_COUNT}
        </span>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((url, index) => (
          <div
            key={url}
            className="group relative overflow-hidden rounded-xl border border-brand-ink/15 bg-brand-surface"
          >
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={url}
                alt={`Foto Ball Python ${index + 1}`}
                fill
                sizes="(max-width: 640px) 45vw, 160px"
                className="object-cover"
              />
            </div>

            {index === 0 && (
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-gold px-2 py-0.5 text-[10px] font-bold text-brand-ink shadow-sm">
                <Star className="h-2.5 w-2.5 fill-brand-ink" />
                Utama
              </span>
            )}

            <div className="flex items-center justify-between gap-1 border-t border-brand-ink/10 bg-brand-bg p-1.5">
              {index > 0 ? (
                <button
                  type="button"
                  disabled={disabled || isUploading}
                  onClick={() => handleSetPrimary(index)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-ink transition hover:bg-brand-surface disabled:opacity-50"
                >
                  <Star className="h-3 w-3" />
                  <span>Utama</span>
                </button>
              ) : (
                <span className="px-2 py-1 text-[11px] font-semibold text-brand-ink-muted">
                  Foto #1
                </span>
              )}

              <button
                type="button"
                disabled={disabled || isUploading}
                onClick={() => handleRemove(index)}
                aria-label={`Hapus foto ${index + 1}`}
                className="rounded-lg p-1 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {remainingSlots > 0 && (
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-brand-ink/20 bg-brand-surface/70 px-3 py-4 text-center transition hover:border-brand-orange hover:bg-brand-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-brand-orange" />
                <span className="text-xs font-bold text-brand-ink">
                  Mengunggah...
                </span>
              </>
            ) : (
              <>
                <ImagePlus className="h-6 w-6 text-brand-orange" />
                <span className="text-xs font-bold text-brand-ink">
                  Tambah Foto
                </span>
                <span className="text-[11px] text-brand-ink-muted">
                  Sisa {remainingSlots} slot
                </span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || isUploading || remainingSlots <= 0}
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
