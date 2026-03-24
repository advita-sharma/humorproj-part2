"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function UploadImagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setError("Please select an image file.");
      return;
    }

    // Extract all form values immediately — e.currentTarget becomes null after await
    const form = e.currentTarget;
    const imageDescription = (form.elements.namedItem("image_description") as HTMLTextAreaElement).value || null;
    const additionalContext = (form.elements.namedItem("additional_context") as HTMLTextAreaElement).value || null;
    const isPublic = (form.elements.namedItem("is_public") as HTMLInputElement).checked;
    const isCommonUse = (form.elements.namedItem("is_common_use") as HTMLInputElement).checked;

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // Generate a UUID filename preserving the extension
      const ext = file.name.split(".").pop() ?? "jpg";
      const filename = `${crypto.randomUUID()}.${ext}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(filename, file, { upsert: false });

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      // Build public URL
      const publicUrl = `https://qihsgnfjqmkjmoowyfbn.supabase.co/storage/v1/object/public/images/${filename}`;

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      // Insert row into images table
      const { error: insertError } = await supabase.from("images").insert({
        url: publicUrl,
        image_description: imageDescription,
        additional_context: additionalContext,
        is_public: isPublic,
        is_common_use: isCommonUse,
        profile_id: user?.id ?? null,
        created_by_user_id: user?.id,
        modified_by_user_id: user?.id,
      });

      if (insertError) {
        throw new Error(`Database insert failed: ${insertError.message}`);
      }

      router.push("/admin/images");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/images"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Images
        </Link>
        <h1 className="text-2xl font-bold text-white">Upload Image</h1>
      </div>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Preview */}
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-700 border-dashed flex items-center justify-center">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center px-4">
                  <p className="text-zinc-600 text-sm">Image preview</p>
                  <p className="text-zinc-700 text-xs mt-1">Select a file below</p>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm text-zinc-400">Image File <span className="text-red-400">*</span></label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-violet-600 file:text-white file:text-xs file:cursor-pointer cursor-pointer focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm text-zinc-400">Image Description <span className="text-zinc-600 text-xs font-normal">(optional — AI will generate)</span></label>
              <textarea
                name="image_description"
                rows={4}
                placeholder="Describe the image..."
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm text-zinc-400">Additional Context <span className="text-zinc-600 text-xs font-normal">(optional)</span></label>
              <textarea
                name="additional_context"
                rows={3}
                placeholder="Extra context for captioning..."
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_public"
                  className="w-4 h-4 rounded accent-violet-500"
                />
                <span className="text-sm text-zinc-300">Public</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_common_use"
                  className="w-4 h-4 rounded accent-violet-500"
                />
                <span className="text-sm text-zinc-300">Common use</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Uploading..." : "Upload Image"}
          </button>
          <Link
            href="/admin/images"
            className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
