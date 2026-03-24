import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function EditCaptionExamplePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const { data: example } = await admin
    .from("caption_examples")
    .select("*")
    .eq("id", parseInt(id, 10))
    .single();

  if (!example) redirect("/admin/caption-examples");

  async function updateExample(exampleId: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const priorityRaw = formData.get("priority") as string;
    const imageIdRaw = (formData.get("image_id") as string).trim();

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("caption_examples").update({
      image_description: (formData.get("image_description") as string) || null,
      caption: (formData.get("caption") as string) || null,
      explanation: (formData.get("explanation") as string) || null,
      priority: priorityRaw ? parseInt(priorityRaw, 10) : 0,
      image_id: imageIdRaw || null,
      modified_by_user_id: user?.id,
    }).eq("id", exampleId);
    redirect("/admin/caption-examples");
  }

  async function deleteExample(exampleId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("caption_examples").delete().eq("id", exampleId);
    redirect("/admin/caption-examples");
  }

  const updateBound = updateExample.bind(null, example.id);
  const deleteBound = deleteExample.bind(null, example.id);

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/caption-examples"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Caption Examples
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit Caption Example</h1>
      </div>

      <form id="update-caption-example-form" action={updateBound} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Image Description</label>
          <textarea
            name="image_description"
            rows={3}
            defaultValue={example.image_description ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Caption</label>
          <textarea
            name="caption"
            rows={3}
            defaultValue={example.caption ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Explanation</label>
          <textarea
            name="explanation"
            rows={3}
            defaultValue={example.explanation ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Priority</label>
            <input
              type="number"
              name="priority"
              defaultValue={example.priority ?? 0}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Image ID (UUID, optional)</label>
            <input
              type="text"
              name="image_id"
              defaultValue={example.image_id ?? ""}
              placeholder="Optional..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs text-zinc-500 space-y-1">
          <p><span className="text-zinc-400">ID:</span> {example.id}</p>
          <p>
            <span className="text-zinc-400">Created:</span>{" "}
            {example.created_datetime_utc
              ? new Date(example.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>

      </form>
      <div className="flex gap-3">
        <button
          type="submit"
          form="update-caption-example-form"
          className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          Save Changes
        </button>
        <Link
          href="/admin/caption-examples"
          className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
        >
          Cancel
        </Link>
        <form action={deleteBound} className="ml-auto">
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-red-600/10 border border-red-600/20 text-red-400 text-sm hover:bg-red-600/20 transition-colors">
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
