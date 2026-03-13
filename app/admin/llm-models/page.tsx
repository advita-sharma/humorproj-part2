import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";

export default async function LLMModelsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: models, count } = await admin
    .from("llm_models")
    .select("id, name, provider_model_id, is_temperature_supported, created_datetime_utc, llm_providers(name)", {
      count: "exact",
    })
    .order("llm_provider_id", { ascending: true })
    .order("id", { ascending: true })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">LLM Models</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} models
          </p>
        </div>
        <Link
          href="/admin/llm-models/new"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          + New Model
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-14">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Provider</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Provider Model ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-24">Temp?</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-24">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(models ?? []).map((m) => {
              const provider = m.llm_providers as unknown as { name: string } | null;
              return (
                <tr key={m.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{m.id}</td>
                  <td className="px-4 py-3 text-zinc-200 font-medium">{m.name}</td>
                  <td className="px-4 py-3 text-zinc-400 text-xs">
                    {provider?.name ?? <span className="text-zinc-600">—</span>}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 font-mono text-xs">
                    {m.provider_model_id ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {m.is_temperature_supported ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs">Yes</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-zinc-700/50 text-zinc-500 text-xs">No</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                    {m.created_datetime_utc
                      ? new Date(m.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/llm-models/${m.id}`}
                      className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(models ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No LLM models found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/llm-models" />
    </div>
  );
}
