import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function EditLLMModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const [{ data: model }, { data: providers }] = await Promise.all([
    admin.from("llm_models").select("*").eq("id", parseInt(id, 10)).single(),
    admin.from("llm_providers").select("id, name").order("name", { ascending: true }),
  ]);

  if (!model) redirect("/admin/llm-models");

  async function updateModel(modelId: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const name = (formData.get("name") as string).trim();
    if (!name) redirect(`/admin/llm-models/${modelId}`);

    const providerIdRaw = formData.get("llm_provider_id") as string;
    const providerModelId = (formData.get("provider_model_id") as string).trim();

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    await a.from("llm_models").update({
      name,
      llm_provider_id: providerIdRaw ? parseInt(providerIdRaw, 10) : null,
      provider_model_id: providerModelId || null,
      is_temperature_supported: formData.get("is_temperature_supported") === "true",
      modified_by_user_id: user?.id,
    }).eq("id", modelId);
    redirect("/admin/llm-models");
  }

  async function deleteModel(modelId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("llm_models").delete().eq("id", modelId);
    redirect("/admin/llm-models");
  }

  const updateBound = updateModel.bind(null, model.id);
  const deleteBound = deleteModel.bind(null, model.id);

  return (
    <div className="space-y-6 max-w-md">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/llm-models"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; LLM Models
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit LLM Model</h1>
      </div>

      <form id="update-llm-model-form" action={updateBound} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="name"
            required
            defaultValue={model.name ?? ""}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">Provider</label>
          <select
            name="llm_provider_id"
            defaultValue={model.llm_provider_id ?? ""}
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
            defaultValue={model.provider_model_id ?? ""}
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
            defaultChecked={model.is_temperature_supported ?? false}
            className="w-4 h-4 rounded accent-violet-500"
          />
          <span className="text-sm text-zinc-300">Temperature supported</span>
        </label>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-xs text-zinc-500 space-y-1">
          <p><span className="text-zinc-400">ID:</span> {model.id}</p>
          <p>
            <span className="text-zinc-400">Created:</span>{" "}
            {model.created_datetime_utc
              ? new Date(model.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>

      </form>
      <div className="flex gap-3">
        <button
          type="submit"
          form="update-llm-model-form"
          className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          Save Changes
        </button>
        <Link
          href="/admin/llm-models"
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
