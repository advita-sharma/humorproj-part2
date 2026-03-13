import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";

export default async function LLMProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: providers, count } = await admin
    .from("llm_providers")
    .select("id, name, created_datetime_utc", { count: "exact" })
    .order("id", { ascending: true })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">LLM Providers</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} providers
          </p>
        </div>
        <Link
          href="/admin/llm-providers/new"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          + New Provider
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-28">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(providers ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{p.id}</td>
                <td className="px-4 py-3 text-zinc-200 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {p.created_datetime_utc
                    ? new Date(p.created_datetime_utc).toLocaleDateString()
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/llm-providers/${p.id}`}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(providers ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No LLM providers found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/llm-providers" />
    </div>
  );
}
