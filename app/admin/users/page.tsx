import { createAdminClient } from "@/lib/supabase/admin";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 40;

  const admin = createAdminClient();

  const { data: users, count } = await admin
    .from("profiles")
    .select("id, first_name, last_name, email, is_superadmin, is_in_study, created_datetime_utc", {
      count: "exact",
    })
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} total profiles
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Email</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Joined</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Flags</th>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          {page > 0 && (
            <a
              href={`/admin/users?page=${page - 1}`}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors"
            >
              Previous
            </a>
          )}
          <span className="text-zinc-500 text-sm">
            Page {page + 1} of {totalPages}
          </span>
          {page < totalPages - 1 && (
            <a
              href={`/admin/users?page=${page + 1}`}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors"
            >
              Next
            </a>
          )}
        </div>
      )}
    </div>
  );
}