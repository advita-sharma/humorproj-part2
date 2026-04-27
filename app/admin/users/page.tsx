import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";
import SearchInput from "@/app/admin/components/SearchInput";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page: pageStr, q } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  let query = admin
    .from("profiles")
    .select("id, first_name, last_name, email, is_superadmin, is_in_study, created_datetime_utc", {
      count: "exact",
    })
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  if (q) {
    query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`);
  }

  const { data: users, count } = await query;

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} total profiles
          </p>
        </div>
        <SearchInput
          basePath="/admin/users"
          paramName="q"
          placeholder="Search by name or email…"
          currentValue={q ?? ""}
        />
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Email</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Joined</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Flags</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(users ?? []).map((u) => (
              <tr key={u.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-200">
                  {u.first_name || u.last_name
                    ? `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim()
                    : <span className="text-zinc-600 italic">No name</span>}
                </td>
                <td className="px-4 py-3 text-zinc-400 font-mono text-xs">
                  {u.email ?? "-"}
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs">
                  {u.created_datetime_utc
                    ? new Date(u.created_datetime_utc).toLocaleDateString()
                    : "-"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5 flex-wrap">
                    {u.is_superadmin && (
                      <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 text-xs font-medium">
                        superadmin
                      </span>
                    )}
                    {u.is_in_study && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-medium">
                        in study
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/users/${u.id}`}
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

      {(users ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No users found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/users" extraParams={{ q: q ?? "" }} />
    </div>
  );
}
