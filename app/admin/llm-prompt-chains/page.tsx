import { createAdminClient } from "@/lib/supabase/admin";
import Pagination from "@/app/admin/components/Pagination";
import Link from "next/link";

export default async function LLMPromptChainsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: chains, count } = await admin
    .from("llm_prompt_chains")
    .select("id, caption_request_id, created_datetime_utc", { count: "exact" })
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">LLM Prompt Chains</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {count?.toLocaleString() ?? 0} chains
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Caption Request ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-40">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(chains ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-400 font-mono text-xs">{c.id}</td>
                <td className="px-4 py-3 text-zinc-400 font-mono text-xs">
                  {c.caption_request_id ?? <span className="text-zinc-600">—</span>}
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {c.created_datetime_utc
                    ? new Date(c.created_datetime_utc).toLocaleString()
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/llm-prompt-chains/${c.id}`}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(chains ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No prompt chains found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/llm-prompt-chains" />
    </div>
  );
}
