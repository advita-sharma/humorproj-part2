import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";
import SearchInput from "@/app/admin/components/SearchInput";

export default async function LLMResponsesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; model?: string }>;
}) {
  const { page: pageStr, model } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  // Resolve model name search → model IDs
  let modelIds: number[] | null = null;
  if (model) {
    const { data: models } = await admin
      .from("llm_models")
      .select("id")
      .ilike("name", `%${model}%`);
    modelIds = models?.map((m) => m.id) ?? [];
  }

  let query = admin
    .from("llm_model_responses")
    .select(
      "id, llm_model_response, processing_time_seconds, humor_flavor_id, created_datetime_utc, llm_models(name)",
      { count: "exact" }
    )
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  if (modelIds !== null) {
    if (modelIds.length === 0) {
      // No models matched — force empty result
      query = query.eq("id", "00000000-0000-0000-0000-000000000000");
    } else {
      query = query.in("llm_model_id", modelIds);
    }
  }

  const { data: responses, count } = await query;
  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">LLM Responses</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} responses
          </p>
        </div>
        <SearchInput
          basePath="/admin/llm-responses"
          paramName="model"
          placeholder="Search by model name…"
          currentValue={model ?? ""}
        />
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-32">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Model</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">Flavor</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">Time (s)</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Response (truncated)</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-28">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(responses ?? []).map((r) => {
              const m = r.llm_models as unknown as { name: string } | null;
              const shortId = r.id ? r.id.slice(0, 8) + "…" : "—";
              const responsePreview = r.llm_model_response
                ? String(r.llm_model_response).slice(0, 120) +
                  (String(r.llm_model_response).length > 120 ? "…" : "")
                : null;
              return (
                <tr key={r.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{shortId}</td>
                  <td className="px-4 py-3 text-zinc-300 text-xs">
                    {m?.name ?? <span className="text-zinc-600">—</span>}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs">{r.humor_flavor_id ?? "—"}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {r.processing_time_seconds != null
                      ? Number(r.processing_time_seconds).toFixed(2)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs max-w-xs">
                    <span className="line-clamp-2 font-mono">
                      {responsePreview ?? <span className="text-zinc-700 italic">empty</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                    {r.created_datetime_utc
                      ? new Date(r.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/llm-responses/${r.id}`}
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
        <p className="text-zinc-500 text-sm text-center py-12">No LLM responses found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/llm-responses" extraParams={{ model: model ?? "" }} />
    </div>
  );
}
