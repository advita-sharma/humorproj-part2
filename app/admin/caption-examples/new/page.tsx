import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewCaptionExamplePage() {
  async function createExample(formData: FormData) {
    "use server";
    const a = createAdminClient();

    const priorityRaw = formData.get("priority") as string;
    const imageIdRaw = (formData.get("image_id") as string).trim();

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("caption_examples").insert({
      image_description: (formData.get("image_description") as string) || null,
      caption: (formData.get("caption") as string) || null,
      explanation: (formData.get("explanation") as string) || null,
      priority: priorityRaw ? parseInt(priorityRaw, 10) : 0,
      image_id: imageIdRaw || null,
      created_by_user_id: user?.id,
      modified_by_user_id: user?.id,
    });
    redirect("/admin/caption-examples");
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/caption-examples"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Caption Examples
        </Link>
        <h1 className="text-2xl font-bold text-white">New Caption Example</h1>
      </div>

      <form action={createExample} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Image Description</label>
          <textarea
            name="image_description"
            rows={3}
            placeholder="Describe the image..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Caption</label>
          <textarea
            name="caption"
            rows={3}
            placeholder="The example caption..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Explanation</label>
          <textarea
            name="explanation"
            rows={3}
            placeholder="Why this is a good caption..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Priority</label>
            <input
              type="number"
              name="priority"
              defaultValue={0}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Image ID (UUID, optional)</label>
            <input
              type="text"
              name="image_id"
              placeholder="Optional..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
          >
            Create Example
          </button>
          <Link
            href="/admin/caption-examples"
            className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
