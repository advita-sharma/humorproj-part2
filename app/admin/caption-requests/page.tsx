import { createAdminClient } from "@/lib/supabase/admin";
import Pagination from "@/app/admin/components/Pagination";

export default async function CaptionRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageStr } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 50;

  const admin = createAdminClient();

  const { data: requests, count } = await admin
    .from("caption_requests")
    .select(
      "id, created_datetime_utc, profiles!profile_id(email), images(image_description)",
      { count: "exact" }
    )
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Caption Requests</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {count?.toLocaleString() ?? 0} requests
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-20">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">User Email</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Image Description</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-28">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(requests ?? []).map((r) => {
              const profile = r.profiles as unknown as { email: string | null } | null;
              const image = r.images as unknown as { image_description: string | null } | null;
              return (
                <tr key={r.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{r.id}</td>
                  <td className="px-4 py-3 text-zinc-300 text-xs font-mono">
                    {profile?.email ?? <span className="text-zinc-600 italic">unknown</span>}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 text-xs max-w-sm">
                    <span className="line-clamp-2">
                      {image?.image_description
                        ? image.image_description.slice(0, 120) +
                          (image.image_description.length > 120 ? "…" : "")
                        : <span className="text-zinc-600 italic">no description</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                    {r.created_datetime_utc
                      ? new Date(r.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(requests ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No caption requests found.</p>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/admin/caption-requests" />
    </div>
  );
}
