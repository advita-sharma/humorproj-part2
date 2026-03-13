import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LLMPromptChainDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const [{ data: chain }, { data: responses }] = await Promise.all([
    admin.from("llm_prompt_chains").select("*").eq("id", id).single(),
    admin
      .from("llm_model_responses")
      .select("id, llm_model_response, processing_time_seconds, created_datetime_utc, llm_models(name)")
      .eq("llm_prompt_chain_id", id)
      .order("created_datetime_utc", { ascending: true }),
  ]);

  if (!chain) redirect("/admin/llm-prompt-chains");

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/llm-prompt-chains"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Prompt Chains
        </Link>
        <h1 className="text-2xl font-bold text-white">Prompt Chain Detail</h1>
      </div>

      {/* Chain info */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2 text-xs text-zinc-500">
        <p><span className="text-zinc-400">ID:</span> <span className="font-mono">{chain.id}</span></p>
        {chain.caption_request_id && (
          <p><span className="text-zinc-400">Caption Request ID:</span> <span className="font-mono">{chain.caption_request_id}</span></p>
        )}
        <p>
          <span className="text-zinc-400">Created:</span>{" "}
          {chain.created_datetime_utc
            ? new Date(chain.created_datetime_utc).toLocaleString()
            : "—"}
        </p>
      </div>

      {/* Responses table */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-300">
          Responses ({(responses ?? []).length})
        </h2>
        <div className="rounded-2xl border border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="text-left px-4 py-3 text-zinc-500 font-medium w-32">Response ID</th>
                <th className="text-left px-4 py-3 text-zinc-500 font-medium">Model</th>
                <th className="text-left px-4 py-3 text-zinc-500 font-medium w-24">Time (s)</th>
                <th className="text-left px-4 py-3 text-zinc-500 font-medium">Response (truncated)</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {(responses ?? []).map((r) => {
                const model = r.llm_models as unknown as { name: string } | null;
                const shortId = r.id ? r.id.slice(0, 8) + "…" : "—";
                const preview = r.llm_model_response
                  ? String(r.llm_model_response).slice(0, 100) +
                    (String(r.llm_model_response).length > 100 ? "…" : "")
                  : null;
                return (
                  <tr key={r.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{shortId}</td>
                    <td className="px-4 py-3 text-zinc-300 text-xs">
                      {model?.name ?? <span className="text-zinc-600">—</span>}
                    </td>
                    <td className="px-4 py-3 text-zinc-400 text-xs">
                      {r.processing_time_seconds != null
                        ? Number(r.processing_time_seconds).toFixed(2)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs max-w-xs">
                      <span className="line-clamp-2 font-mono">
                        {preview ?? <span className="text-zinc-700 italic">empty</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/llm-responses/${r.id}?from=${chain.id}`}
                        className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {(responses ?? []).length === 0 && (
          <p className="text-zinc-500 text-sm text-center py-8">No responses in this chain.</p>
        )}
      </div>
    </div>
  );
}
