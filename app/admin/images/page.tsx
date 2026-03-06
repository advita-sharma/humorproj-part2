import { createAdminClient } from "@/lib/supabase/admin";
import Image from "next/image";
import Link from "next/link";

export default async function ImagesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page: pageStr, q } = await searchParams;
  const page = Math.max(0, parseInt(pageStr ?? "0"));
  const perPage = 24;

  const admin = createAdminClient();

  let query = admin
    .from("images")
    .select(
      "id, url, image_description, is_public, is_common_use, created_datetime_utc, profiles(first_name, last_name, email)",
      { count: "exact" }
    )
    .order("created_datetime_utc", { ascending: false })
    .range(page * perPage, (page + 1) * perPage - 1);

  if (q) {
    query = query.ilike("image_description", `%${q}%`);
  }

  const { data: images, count } = await query;
  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Images</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {count?.toLocaleString() ?? 0} total images
          </p>
        </div>

        {/* Search */}
        <form method="GET" action="/admin/images" className="flex gap-2">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search descriptions..."
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 w-56"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-violet-600 text-white text-sm hover:bg-violet-500 transition-colors"
          >
            Search
          </button>
          {q && (
            <a
              href="/admin/images"
              className="px-3 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
            >
              Clear
            </a>
          )}
        </form>
      </div>

      {/* Image grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {(images ?? []).map((img) => {
          const uploader = img.profiles as unknown as {
            first_name: string | null;
            last_name: string | null;
            email: string | null;
          } | null;
          const uploaderName = uploader?.first_name
            ? `${uploader.first_name} ${uploader.last_name ?? ""}`.trim()
            : uploader?.email ?? "Unknown";

          return (
            <div
              key={img.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden group"
            >
              {/* Thumbnail */}
              <div className="relative aspect-square bg-zinc-800">
                {img.url ? (
                  <Image
                    src={img.url}
                    alt={img.image_description ?? "Image"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    unoptimized
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-600 text-xs">
                    No image
                  </div>
                )}
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Link
                    href={`/admin/images/${img.id}`}
                    className="px-3 py-1.5 bg-white text-zinc-900 rounded-lg text-xs font-medium"
                  >
                    Edit
                  </Link>
                </div>
              </div>

              {/* Meta */}
              <div className="p-3 space-y-1">
                <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                  {img.image_description ?? (
                    <span className="text-zinc-600 italic">No description</span>
                  )}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {img.is_public && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                      public
                    </span>
                  )}
                  {img.is_common_use && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400">
                      common use
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-600 truncate">{uploaderName}</p>
              </div>
            </div>
          );
        })}
      </div>

      {(images ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No images found.</p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          {page > 0 && (
            <a
              href={`/admin/images?page=${page - 1}${q ? `&q=${q}` : ""}`}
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
              href={`/admin/images?page=${page + 1}${q ? `&q=${q}` : ""}`}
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