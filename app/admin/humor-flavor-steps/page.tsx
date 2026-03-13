import { createAdminClient } from "@/lib/supabase/admin";

export default async function HumorFlavorStepsPage() {
  const admin = createAdminClient();

  const { data: steps, count } = await admin
    .from("humor_flavor_steps")
    .select(
      "id, order_by, description, llm_model_id, llm_temperature, llm_system_prompt, llm_user_prompt, humor_flavor_id, humor_flavors(slug)",
      { count: "exact" }
    )
    .order("humor_flavor_id", { ascending: true })
    .order("order_by", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Humor Flavor Steps</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {count?.toLocaleString() ?? 0} steps
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-14">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Flavor</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">Order</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Description</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">Model ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">Temp</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">System Prompt</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">User Prompt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(steps ?? []).map((s) => {
              const flavor = s.humor_flavors as unknown as { slug: string } | null;
              return (
                <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{s.id}</td>
                  <td className="px-4 py-3 text-violet-300 font-mono text-xs whitespace-nowrap">
                    {flavor?.slug ?? <span className="text-zinc-600">—</span>}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-center">{s.order_by ?? "—"}</td>
                  <td className="px-4 py-3 text-zinc-300 max-w-[160px]">
                    <span className="line-clamp-2 text-xs">{s.description ?? "—"}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-400 font-mono text-xs">{s.llm_model_id ?? "—"}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">{s.llm_temperature ?? "—"}</td>
                  <td className="px-4 py-3 text-zinc-500 text-xs max-w-[180px]">
                    <span className="line-clamp-2 font-mono">
                      {s.llm_system_prompt
                        ? s.llm_system_prompt.slice(0, 100) + (s.llm_system_prompt.length > 100 ? "…" : "")
                        : <span className="text-zinc-700 italic">empty</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs max-w-[180px]">
                    <span className="line-clamp-2 font-mono">
                      {s.llm_user_prompt
                        ? s.llm_user_prompt.slice(0, 100) + (s.llm_user_prompt.length > 100 ? "…" : "")
                        : <span className="text-zinc-700 italic">empty</span>}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(steps ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No flavor steps found.</p>
      )}
    </div>
  );
}
