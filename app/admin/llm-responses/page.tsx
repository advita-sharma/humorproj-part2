import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";

export default async function LLMResponsesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: rawResponses } = await admin
    .from("llm_model_responses")
    .select(
      "id, llm_model_response, processing_time_seconds, humor_flavor_id, created_datetime_utc, llm_models(name)"
    )
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage); // perPage+1 to detect next page

  const hasNextPage = (rawResponses?.length ?? 0) > perPage;
  const responses = rawResponses?.slice(0, perPage) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">LLM Responses</h1>
        <p className="text-zinc-500 text-sm mt-1">Page {page + 1}</p>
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
            {responses.map((r) => {
              const model = r.llm_models as unknown as { name: string } | null;
              const shortId = r.id ? r.id.slice(0, 8) + "…" : "—";
              const responsePreview = r.llm_model_response
                ? String(r.llm_model_response).slice(0, 120) +
                  (String(r.llm_model_response).length > 120 ? "…" : "")
                : null;
              return (
                <tr key={r.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{shortId}</td>
                  <td className="px-4 py-3 text-zinc-300 text-xs">
                    {model?.name ?? <span className="text-zinc-600">—</span>}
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

      {responses.length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No LLM responses found.</p>
      )}

      <Pagination currentPage={page} hasNextPage={hasNextPage} basePath="/admin/llm-responses" />
    </div>
  );
}
