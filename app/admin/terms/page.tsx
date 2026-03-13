import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";

export default async function TermsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: terms, count } = await admin
    .from("terms")
    .select("id, term, definition, priority, term_type_id, created_datetime_utc", {
      count: "exact",
    })
    .order("priority", { ascending: false })
    .order("term", { ascending: true })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Terms</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} terms
          </p>
        </div>
        <Link
          href="/admin/terms/new"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          + New Term
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Term</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Definition</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">Priority</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">Type</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-24">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(terms ?? []).map((t) => (
              <tr key={t.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-200 font-medium">{t.term}</td>
                <td className="px-4 py-3 text-zinc-400 max-w-sm">
                  <span className="line-clamp-2 text-xs">{t.definition ?? "—"}</span>
                </td>
                <td className="px-4 py-3 text-zinc-400 text-center">{t.priority ?? 0}</td>
                <td className="px-4 py-3 text-zinc-500 text-xs">{t.term_type_id ?? "—"}</td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {t.created_datetime_utc
                    ? new Date(t.created_datetime_utc).toLocaleDateString()
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/terms/${t.id}`}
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

      {(terms ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No terms found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/terms" />
    </div>
  );
}
