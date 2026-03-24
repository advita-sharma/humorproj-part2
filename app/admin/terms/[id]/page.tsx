import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function EditTermPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const { data: term } = await admin
    .from("terms")
    .select("*")
    .eq("id", parseInt(id, 10))
    .single();

  if (!term) redirect("/admin/terms");

  async function updateTerm(termId: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const termText = (formData.get("term") as string).trim();
    if (!termText) redirect(`/admin/terms/${termId}`);

    const priorityRaw = formData.get("priority") as string;
    const termTypeRaw = formData.get("term_type_id") as string;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("terms").update({
      term: termText,
      definition: (formData.get("definition") as string) || null,
      example: (formData.get("example") as string) || null,
      priority: priorityRaw ? parseInt(priorityRaw, 10) : 0,
      term_type_id: termTypeRaw ? parseInt(termTypeRaw, 10) : null,
      modified_by_user_id: user?.id,
    }).eq("id", termId);
    redirect("/admin/terms");
  }

  async function deleteTerm(termId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("terms").delete().eq("id", termId);
    redirect("/admin/terms");
  }

  const updateBound = updateTerm.bind(null, term.id);
  const deleteBound = deleteTerm.bind(null, term.id);

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/terms"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Terms
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit Term</h1>
      </div>

      <form id="update-term-form" action={updateBound} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Term <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="term"
            required
            defaultValue={term.term ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Definition</label>
          <textarea
            name="definition"
            rows={4}
            defaultValue={term.definition ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Example</label>
          <textarea
            name="example"
            rows={3}
            defaultValue={term.example ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Priority</label>
            <input
              type="number"
              name="priority"
              defaultValue={term.priority ?? 0}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm text-zinc-400">Type ID</label>
            <input
              type="number"
              name="term_type_id"
              defaultValue={term.term_type_id ?? ""}
              placeholder="Optional..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs text-zinc-500 space-y-1">
          <p><span className="text-zinc-400">ID:</span> {term.id}</p>
          <p>
            <span className="text-zinc-400">Created:</span>{" "}
            {term.created_datetime_utc
              ? new Date(term.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>

      </form>
      <div className="flex gap-3">
        <button
          type="submit"
          form="update-term-form"
          className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          Save Changes
        </button>
        <Link
          href="/admin/terms"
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
