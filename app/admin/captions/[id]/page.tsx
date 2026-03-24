import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default async function CaptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const { data: caption } = await admin
    .from("captions")
    .select(
      `*, profiles!profile_id(first_name, last_name, email), humor_flavors(slug), images(url, image_description)`
    )
    .eq("id", id)
    .single();

  if (!caption) redirect("/admin/captions");

  const author = caption.profiles as unknown as {
    first_name: string | null;
    last_name: string | null;
    email: string | null;
  } | null;

  const flavor = caption.humor_flavors as unknown as { slug: string } | null;
  const image = caption.images as unknown as {
    url: string | null;
    image_description: string | null;
  } | null;

  const authorName = author?.first_name
    ? `${author.first_name} ${author.last_name ?? ""}`.trim()
    : author?.email ?? "Unknown";

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/captions"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Captions
        </Link>
        <h1 className="text-2xl font-bold text-white">Caption Detail</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image */}
        <div className="space-y-3">
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
            {image?.url ? (
              <Image
                src={image.url}
                alt="Caption image"
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
                No image
              </div>
            )}
          </div>
          {image?.image_description && (
            <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3">
              <p className="text-xs text-zinc-500 leading-relaxed">{image.image_description}</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Caption</p>
              <p className="text-zinc-200 text-sm leading-relaxed">{caption.content ?? <span className="text-zinc-600 italic">No content</span>}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Author</p>
                <p className="text-zinc-300 text-xs font-mono">{authorName}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Flavor</p>
                {flavor?.slug ? (
                  <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 text-xs">
                    {flavor.slug}
                  </span>
                ) : (
                  <span className="text-zinc-600 text-xs">—</span>
                )}
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Likes</p>
                <p className="text-zinc-300 text-sm font-medium">{caption.like_count ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Status</p>
                <div className="flex gap-1.5 flex-wrap">
                  {caption.is_public ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs">public</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-400 text-xs">private</span>
                  )}
                  {caption.is_featured && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-xs">featured</span>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-4 space-y-2 text-xs text-zinc-500">
              <p><span className="text-zinc-400">ID:</span> <span className="font-mono">{caption.id}</span></p>
              <p>
                <span className="text-zinc-400">Created:</span>{" "}
                {caption.created_datetime_utc
                  ? new Date(caption.created_datetime_utc).toLocaleString()
                  : "—"}
              </p>
              {caption.caption_request_id && (
                <p><span className="text-zinc-400">Caption Request ID:</span> <span className="font-mono">{caption.caption_request_id}</span></p>
              )}
              {caption.llm_prompt_chain_id && (
                <p><span className="text-zinc-400">LLM Prompt Chain ID:</span> <span className="font-mono">{caption.llm_prompt_chain_id}</span></p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
