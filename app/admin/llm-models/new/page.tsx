import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewLLMModelPage() {
  const admin = createAdminClient();
  const { data: providers } = await admin
    .from("llm_providers")
    .select("id, name")
    .order("name", { ascending: true });

  async function createModel(formData: FormData) {
    "use server";
    const a = createAdminClient();
    const name = (formData.get("name") as string).trim();
    if (!name) redirect("/admin/llm-models/new");

    const providerIdRaw = formData.get("llm_provider_id") as string;
    const providerModelId = (formData.get("provider_model_id") as string).trim();

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("llm_models").insert({
      name,
      llm_provider_id: providerIdRaw ? parseInt(providerIdRaw, 10) : null,
      provider_model_id: providerModelId || null,
      is_temperature_supported: formData.get("is_temperature_supported") === "true",
      created_by_user_id: user?.id,
      modified_by_user_id: user?.id,
    });
    redirect("/admin/llm-models");
  }

  return (
    <div className="space-y-6 max-w-md">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/llm-models"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; LLM Models
        </Link>
        <h1 className="text-2xl font-bold text-white">New LLM Model</h1>
      </div>

      <form action={createModel} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="name"
            required
            placeholder="e.g. GPT-4o, Claude 3.5 Sonnet..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Provider</label>
          <select
            name="llm_provider_id"
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
          >
            <option value="">— Select provider —</option>
            {(providers ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Provider Model ID</label>
          <input
            type="text"
            name="provider_model_id"
            placeholder="e.g. gpt-4o-2024-11-20..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="hidden"
            name="is_temperature_supported"
            value="false"
          />
          <input
            type="checkbox"
            name="is_temperature_supported"
            value="true"
            className="w-4 h-4 rounded accent-violet-500"
          />
          <span className="text-sm text-zinc-300">Temperature supported</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
          >
            Create Model
          </button>
          <Link
            href="/admin/llm-models"
            className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
