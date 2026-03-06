import { createAdminClient } from "@/lib/supabase/admin";
import Image from "next/image";

export default async function CaptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; flavor?: string }>;
}) {
  const { page: pageStr, flavor } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 30;

  const admin = createAdminClient();

  // Get flavor list for filter dropdown
  const { data: flavors } = await admin
    .from("humor_flavors")
    .select("id, slug")
    .order("slug");

  let query = admin
    .from("captions")
    .select(
      `id, content, like_count, is_public, is_featured, created_datetime_utc,
       profiles(first_name, last_name, email),
       humor_flavors(slug),
       images(url)`,
      { count: "exact" }
    )
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  if (flavor) {
    // Filter by humor flavor slug via joined table
    const { data: flavorRow } = await admin
      .from("humor_flavors")
      .select("id")
      .eq("slug", flavor)
      .single();
    if (flavorRow) {
      query = query.eq("humor_flavor_id", flavorRow.id);
    }
  }

  const { data: captions, count } = await query;
  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Captions</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} total
          </p>
        </div>

        {/* Flavor filter */}
        <form method="GET" action="/admin/captions" className="flex gap-2">
          <select
            name="flavor"
            defaultValue={flavor ?? ""}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
          >
            <option value="">All flavors</option>
            {(flavors ?? []).map((f) => (
              <option key={f.id} value={f.slug}>
                {f.slug}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-violet-600 text-white text-sm hover:bg-violet-500 transition-colors"
          >
            Filter
          </button>
          {flavor && (
            <a
              href="/admin/captions"
              className="px-3 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
            >
              Clear
            </a>
          )}
        </form>
      </div>

      <div className="space-y-2">
        {(captions ?? []).map((cap) => {
          const author = cap.profiles as unknown as {
            first_name: string | null;
            last_name: string | null;
            email: string | null;
          } | null;
          const flavorSlug = (cap.humor_flavors as unknown as { slug: string } | null)?.slug;
          const imgUrl = (cap.images as unknown as { url: string | null } | null)?.url;
          const authorName = author?.first_name
            ? `${author.first_name} ${author.last_name ?? ""}`.trim()
            : author?.email ?? "Unknown";

          return (
            <div
              key={cap.id}
              className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 hover:bg-zinc-900 transition-colors"
            >
              {/* Image thumbnail */}
              <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-zinc-800">
                {imgUrl ? (
                  <Image
                    src={imgUrl}
                    alt="Caption image"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-600 text-xs">
                    ?
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm text-zinc-200 leading-relaxed">
                  {cap.content ?? (
                    <span className="text-zinc-600 italic">No content</span>
                  )}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {flavorSlug && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400">
                      {flavorSlug}
                    </span>
                  )}
                  {cap.is_featured && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                      featured
                    </span>
                  )}
                  {!cap.is_public && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-400">
                      private
                    </span>
                  )}
                  <span className="text-xs text-zinc-600">{authorName}</span>
                  <span className="text-xs text-zinc-600">
                    {cap.created_datetime_utc
                      ? new Date(cap.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="shrink-0 text-right space-y-1">
                <p className="text-sm font-medium text-white">
                  {cap.like_count ?? 0}
                </p>
                <p className="text-xs text-zinc-600">likes</p>
              </div>
            </div>
          );
        })}
      </div>

      {(captions ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">
          No captions found.
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          {page > 0 && (
            <a
              href={`/admin/captions?page=${page - 1}${flavor ? `&flavor=${flavor}` : ""}`}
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
              href={`/admin/captions?page=${page + 1}${flavor ? `&flavor=${flavor}` : ""}`}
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