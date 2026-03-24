import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function EditLLMProviderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const { data: provider } = await admin
    .from("llm_providers")
    .select("*")
    .eq("id", parseInt(id, 10))
    .single();

  if (!provider) redirect("/admin/llm-providers");

  async function updateProvider(providerId: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const name = (formData.get("name") as string).trim();
    if (!name) redirect(`/admin/llm-providers/${providerId}`);
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("llm_providers").update({ name, modified_by_user_id: user?.id }).eq("id", providerId);
    redirect("/admin/llm-providers");
  }

  async function deleteProvider(providerId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("llm_providers").delete().eq("id", providerId);
    redirect("/admin/llm-providers");
  }

  const updateBound = updateProvider.bind(null, provider.id);
  const deleteBound = deleteProvider.bind(null, provider.id);

  return (
    <div className="space-y-6 max-w-md">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/llm-providers"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; LLM Providers
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit LLM Provider</h1>
      </div>

      <form id="update-llm-provider-form" action={updateBound} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="name"
            required
            defaultValue={provider.name ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs text-zinc-500 space-y-1">
          <p><span className="text-zinc-400">ID:</span> {provider.id}</p>
          <p>
            <span className="text-zinc-400">Created:</span>{" "}
            {provider.created_datetime_utc
              ? new Date(provider.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>

      </form>
      <div className="flex gap-3">
        <button
          type="submit"
          form="update-llm-provider-form"
          className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          Save Changes
        </button>
        <Link
          href="/admin/llm-providers"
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
