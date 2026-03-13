import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function HumorFlavorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const [{ data: flavor }, { data: steps }, { data: models }] = await Promise.all([
    admin.from("humor_flavors").select("*").eq("id", id).single(),
    admin
      .from("humor_flavor_steps")
      .select("*, llm_models(name)")
      .eq("humor_flavor_id", id)
      .order("order_by", { ascending: true }),
    admin.from("llm_models").select("id, name"),
  ]);

  if (!flavor) redirect("/admin/humor-flavors");

  const modelMap = Object.fromEntries((models ?? []).map((m) => [m.id, m.name]));

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/humor-flavors"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Humor Flavors
        </Link>
        <h1 className="text-2xl font-bold text-white">{flavor.slug}</h1>
      </div>

      {/* Flavor info */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">ID</p>
            <p className="text-zinc-400 font-mono">{flavor.id}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Created</p>
            <p className="text-zinc-400 text-xs">
              {flavor.created_datetime_utc
                ? new Date(flavor.created_datetime_utc).toLocaleString()
                : "—"}
            </p>
          </div>
        </div>
        {flavor.description && (
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Description</p>
            <p className="text-zinc-300 text-sm leading-relaxed">{flavor.description}</p>
          </div>
        )}
      </div>

      {/* Steps */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-300">
          Steps ({(steps ?? []).length})
        </h2>

        {(steps ?? []).length === 0 ? (
          <p className="text-zinc-600 text-sm">No steps configured for this flavor.</p>
        ) : (
          <div className="space-y-4">
            {(steps ?? []).map((step) => {
              const modelName = modelMap[step.llm_model_id] ?? `Model #${step.llm_model_id}`;
              return (
                <div key={step.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 text-xs flex items-center justify-center font-medium">
                        {step.order_by}
                      </span>
                      <span className="text-zinc-300 text-sm font-medium">
                        {step.description ?? `Step ${step.order_by}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      <span>{modelName}</span>
                      {step.llm_temperature != null && (
                        <span className="px-2 py-0.5 rounded bg-zinc-800">
                          temp {step.llm_temperature}
                        </span>
                      )}
                    </div>
                  </div>

                  {step.llm_system_prompt && (
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-500 uppercase tracking-wider">System Prompt</p>
                      <pre className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-zinc-300 font-mono whitespace-pre-wrap overflow-auto max-h-48">
                        {step.llm_system_prompt}
                      </pre>
                    </div>
                  )}

                  {step.llm_user_prompt && (
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-500 uppercase tracking-wider">User Prompt</p>
                      <pre className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-zinc-300 font-mono whitespace-pre-wrap overflow-auto max-h-48">
                        {step.llm_user_prompt}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
