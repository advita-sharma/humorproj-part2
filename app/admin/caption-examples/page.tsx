import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import Pagination from "@/app/admin/components/Pagination";

export default async function CaptionExamplesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: examples, count } = await admin
    .from("caption_examples")
    .select("id, image_description, caption, priority, created_datetime_utc", {
      count: "exact",
    })
    .order("priority", { ascending: false })
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Caption Examples</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} examples
          </p>
        </div>
        <Link
          href="/admin/caption-examples/new"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          + New Example
        </Link>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Image Description</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Caption</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">Priority</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-24">Created</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(examples ?? []).map((e) => (
              <tr key={e.id} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{e.id}</td>
                <td className="px-4 py-3 text-zinc-300 text-xs max-w-xs">
                  <span className="line-clamp-2">{e.image_description ?? "—"}</span>
                </td>
                <td className="px-4 py-3 text-zinc-400 text-xs max-w-xs">
                  <span className="line-clamp-2">{e.caption ?? "—"}</span>
                </td>
                <td className="px-4 py-3 text-zinc-400 text-center">{e.priority ?? 0}</td>
                <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                  {e.created_datetime_utc
                    ? new Date(e.created_datetime_utc).toLocaleDateString()
                    : "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/caption-examples/${e.id}`}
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

      {(examples ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No caption examples found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/caption-examples" />
    </div>
  );
}
