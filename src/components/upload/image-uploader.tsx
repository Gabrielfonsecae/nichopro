"use client";

import { useCallback, useRef, useState, type ChangeEvent } from "react";
import { Image, Trash2, Upload } from "lucide-react";
import { uploadImage } from "@/lib/upload/upload-image";
import { uploadErrorMessage } from "@/lib/upload/upload-error";

type ImageUploaderProps = {
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  disabled?: boolean;
  accept?: string;
};

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-[#e7e2eb] bg-white pl-10 text-sm text-[#30253b] outline-none focus:border-[#ff7a1a] focus:ring-4 focus:ring-orange-100";

export function ImageUploader({
  value,
  onChange,
  label = "Imagem",
  disabled,
  accept,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      setError(null);
      setUploading(true);
      try {
        const url = await uploadImage(file);
        onChange(url);
      } catch (err) {
        setError(uploadErrorMessage(err));
      } finally {
        setUploading(false);
        event.target.value = "";
      }
    },
    [onChange],
  );

  const clear = useCallback(() => {
    setError(null);
    onChange(null);
  }, [onChange]);

  return (
    <section className="space-y-2">
      <label className="block text-xs font-semibold text-[#4c4356]">{label}</label>
      <div className="relative mt-1.5 block">
        <Upload
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a198aa]"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept ?? "image/*"}
          disabled={disabled || uploading}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      {value && (
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#e7e2eb] bg-[#f7f0ff] px-3 py-2">
          <Image size={14} className="text-[#5a347f]" />
          <span className="text-xs text-[#5a347f] truncate max-w-[200px]">
            {value.split("/").pop() ?? value}
          </span>
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            aria-label="Remover imagem"
            className="ml-auto p-1 text-[#5a347f] hover:bg-[#efe8ff] rounded-lg transition"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1 rounded-xl border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
          {error}
        </p>
      )}
    </section>
  );
}
