import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewTermPage() {
  async function createTerm(formData: FormData) {
    "use server";
    const a = createAdminClient();
    const term = (formData.get("term") as string).trim();
    if (!term) redirect("/admin/terms/new");

    const priorityRaw = formData.get("priority") as string;
    const termTypeRaw = formData.get("term_type_id") as string;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("terms").insert({
      term,
      definition: (formData.get("definition") as string) || null,
      example: (formData.get("example") as string) || null,
      priority: priorityRaw ? parseInt(priorityRaw, 10) : 0,
      term_type_id: termTypeRaw ? parseInt(termTypeRaw, 10) : null,
      created_by_user_id: user?.id,
      modified_by_user_id: user?.id,
    });
    redirect("/admin/terms");
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/terms"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Terms
        </Link>
        <h1 className="text-2xl font-bold text-white">New Term</h1>
      </div>

      <form action={createTerm} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Term <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="term"
            required
            placeholder="Enter term..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Definition</label>
          <textarea
            name="definition"
            rows={4}
            placeholder="Definition of the term..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Example</label>
          <textarea
            name="example"
            rows={3}
            placeholder="Usage example..."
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
            <label className="text-sm text-zinc-400">Type ID</label>
            <input
              type="number"
              name="term_type_id"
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
            Create Term
          </button>
          <Link
            href="/admin/terms"
            className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
