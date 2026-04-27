import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";
import SearchInput from "@/app/admin/components/SearchInput";

export default async function HumorFlavorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page: pageStr, q } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  let query = admin
    .from("humor_flavors")
    .select("id, slug, description, created_datetime_utc", { count: "exact" })
    .order("id", { ascending: true })
    .range(page * perPage, (page + 1) * perPage - 1);

  if (q) {
    query = query.or(`slug.ilike.%${q}%,description.ilike.%${q}%`);
  }

  const { data: flavors, count } = await query;

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Humor Flavors</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} flavors
          </p>
        </div>
        <SearchInput
          basePath="/admin/humor-flavors"
          paramName="q"
          placeholder="Search by slug or description…"
          currentValue={q ?? ""}
        />
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Slug</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Description</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(flavors ?? []).map((f) => (
              <tr key={f.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{f.id}</td>
                <td className="px-4 py-3 text-violet-300 font-mono text-xs">{f.slug}</td>
                <td className="px-4 py-3 text-zinc-300 max-w-md">
                  <span className="line-clamp-2">{f.description ?? <span className="text-zinc-600 italic">No description</span>}</span>
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {f.created_datetime_utc
                    ? new Date(f.created_datetime_utc).toLocaleDateString()
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/humor-flavors/${f.id}`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(flavors ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No humor flavors found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/humor-flavors" extraParams={{ q: q ?? "" }} />
    </div>
  );
}
