import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default async function EditImagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error: qError } = await searchParams;

  const admin = createAdminClient();

  const [{ data: image }, { count: captionCount }] = await Promise.all([
    admin.from("images").select("*").eq("id", id).single(),
    admin
      .from("captions")
      .select("id", { count: "exact", head: true })
      .eq("image_id", id),
  ]);

  if (!image) {
    redirect("/admin/images");
  }

  // Server Actions - close over `id` from the outer scope
  async function updateImage(formData: FormData) {
    "use server";
    const a = createAdminClient();
    await a
      .from("images")
      .update({
        image_description: (formData.get("image_description") as string) || null,
        additional_context: (formData.get("additional_context") as string) || null,
        is_public: formData.get("is_public") === "true",
        is_common_use: formData.get("is_common_use") === "true",
      })
      .eq("id", id);
    redirect("/admin/images");
  }

  async function deleteImage() {
    "use server";
    const a = createAdminClient();
    const { error } = await a.from("images").delete().eq("id", id);
    if (error) {
      redirect(`/admin/images/${id}?error=has_references`);
    }
    redirect("/admin/images");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/images"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Images
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit Image</h1>
      </div>

      {qError === "has_references" && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3">
          <p className="text-red-400 text-sm">
            Cannot delete: this image has {captionCount ?? "linked"} caption(s).
            Delete associated captions first.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preview */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
            {image.url ? (
              <Image
                src={image.url}
                alt={image.image_description ?? "Image"}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
                No image URL
              </div>
            )}
          </div>
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 space-y-1 text-xs text-zinc-500">
            <p>
              <span className="text-zinc-400">ID:</span>{" "}
              <span className="font-mono">{image.id}</span>
            </p>
            <p>
              <span className="text-zinc-400">Uploaded:</span>{" "}
              {image.created_datetime_utc
                ? new Date(image.created_datetime_utc).toLocaleString()
                : "-"}
            </p>
            <p>
              <span className="text-zinc-400">Captions:</span>{" "}
              {captionCount ?? 0}
            </p>
          </div>
        </div>

        {/* Edit form */}
        <form action={updateImage} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Description</label>
            <textarea
              name="image_description"
              defaultValue={image.image_description ?? ""}
              rows={4}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
              placeholder="Image description..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Additional Context</label>
            <textarea
              name="additional_context"
              defaultValue={image.additional_context ?? ""}
              rows={2}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
              placeholder="Extra context for captioning..."
            />
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="hidden"
                name="is_public"
                value="false"
              />
              <input
                type="checkbox"
                name="is_public"
                value="true"
                defaultChecked={image.is_public ?? false}
                className="w-4 h-4 rounded accent-violet-500"
              />
              <span className="text-sm text-zinc-300">Public</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="hidden"
                name="is_common_use"
                value="false"
              />
              <input
                type="checkbox"
                name="is_common_use"
                value="true"
                defaultChecked={image.is_common_use ?? false}
                className="w-4 h-4 rounded accent-violet-500"
              />
              <span className="text-sm text-zinc-300">Common use</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
            >
              Save Changes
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

      {/* Danger zone */}
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 space-y-3">
        <h3 className="text-sm font-medium text-red-400">Danger Zone</h3>
        <p className="text-xs text-zinc-500">
          Deleting an image is permanent and will fail if it has associated
          captions ({captionCount ?? 0} caption(s) currently).
        </p>
        <form action={deleteImage}>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 text-sm hover:bg-red-600/30 transition-colors"
            onClick={(e) => {
              if (
                !confirm(
                  `Delete this image? This cannot be undone. It has ${captionCount ?? 0} caption(s).`
                )
              )
                e.preventDefault();
            }}
          >
            Delete Image
          </button>
        </form>
      </div>
    </div>
  );
}