import Image from "next/image";
import { createAdminClient } from "@/lib/supabase/admin";
import { FlavorStat } from "./components/EvergreenScatter";
import FlavorFatigue, { FatigueSeries } from "./components/FlavorFatigue";

const FORMULA_STARTS = [
  "me ",
  "me:",
  "when ",
  "pov",
  "that feeling",
  "nobody:",
  "everyone:",
  "me when",
];

function isFormula(content: string): boolean {
  const lower = content.toLowerCase().trimStart();
  return FORMULA_STARTS.some((w) => lower.startsWith(w));
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

export default async function DashboardPage() {
  const admin = createAdminClient();

  const [
    { count: captionCount },
    { count: imageCount },
    { count: userCount },
    { count: voteCount },
    { data: rawVotes },
    { data: rawCaptions },
    { data: rawShares },
  ] = await Promise.all([
    admin.from("captions").select("id", { count: "exact", head: true }),
    admin.from("images").select("id", { count: "exact", head: true }),
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("caption_votes").select("id", { count: "exact", head: true }),
    admin
      .from("caption_votes")
      .select("created_datetime_utc, vote_value, captions(id, content, humor_flavors(slug), images(url))")
      .limit(50000),
    admin
      .from("captions")
      .select("content, like_count, humor_flavors(slug), images(url)")
      .not("humor_flavor_id", "is", null)
      .limit(50000),
    admin
      .from("shares")
      .select("captions(humor_flavors(slug))")
      .limit(50000),
  ]);

  // --- Build per-flavor buckets, only for flavors that have captions ---
  type FlavorBucket = {
    votes: number[];
    contents: string[];
    likes: number[];
    shares: number;
  };

  const buckets = new Map<string, FlavorBucket>();

  // Caption data (one row per caption) - this seeds the buckets
  for (const row of rawCaptions ?? []) {
    const slug = (row.humor_flavors as unknown as { slug: string } | null)?.slug;
    if (!slug) continue;
    if (!buckets.has(slug)) buckets.set(slug, { votes: [], contents: [], likes: [], shares: 0 });
    const b = buckets.get(slug)!;
    if (row.content) b.contents.push(row.content);
    b.likes.push(row.like_count ?? 0);
  }

  // Vote data (one row per vote)
  for (const row of rawVotes ?? []) {
    const slug = (
      row.captions as unknown as { humor_flavors: { slug: string } | null } | null
    )?.humor_flavors?.slug;
    if (!slug) continue;
    if (!buckets.has(slug)) buckets.set(slug, { votes: [], contents: [], likes: [], shares: 0 });
    buckets.get(slug)!.votes.push(row.vote_value);
  }

  // Share data
  for (const row of rawShares ?? []) {
    const slug = (
      row.captions as unknown as { humor_flavors: { slug: string } | null } | null
    )?.humor_flavors?.slug;
    if (slug && buckets.has(slug)) buckets.get(slug)!.shares += 1;
  }

  // Smoothing constant: flavors with fewer captions than this are penalized
  const SMOOTHING = 10;

  const flavorStats: FlavorStat[] = Array.from(buckets.entries())
    .map(([slug, { votes, contents, likes, shares }]) => {
      const totalVotes = votes.length;
      const upvotes = votes.filter((v) => v > 0).length;
      const downvotes = votes.filter((v) => v < 0).length;
      const avg = totalVotes > 0 ? votes.reduce((a, b) => a + b, 0) / totalVotes : 0;
      const sd = stdDev(votes);
      const consistency = 1 / (1 + sd);
      const formulaCount = contents.filter(isFormula).length;
      const formulaRate = contents.length > 0 ? formulaCount / contents.length : 0;
      const evergreenScore = avg * consistency;
      const numCaptions = likes.length;
      // Bayesian-smoothed score: penalizes flavors with very few captions
      const weightedScore = evergreenScore * (numCaptions / (numCaptions + SMOOTHING));
      const avgLikes =
        likes.length > 0 ? likes.reduce((a, b) => a + b, 0) / likes.length : 0;

      return {
        slug,
        captionCount: numCaptions,
        totalVotes,
        upvotes,
        downvotes,
        shareCount: shares,
        avgLikes: parseFloat(avgLikes.toFixed(2)),
        avgVote: parseFloat(avg.toFixed(3)),
        consistency: parseFloat(consistency.toFixed(4)),
        formulaRate: parseFloat(formulaRate.toFixed(3)),
        evergreenScore: parseFloat(evergreenScore.toFixed(4)),
        weightedScore: parseFloat(weightedScore.toFixed(4)),
      };
    })
    .sort((a, b) => b.weightedScore - a.weightedScore);

  // --- Top caption per flavor (best liked) ---
  const topByFlavor = new Map<string, { content: string; likes: number; imageUrl: string | null }>();
  for (const row of rawCaptions ?? []) {
    const slug = (row.humor_flavors as unknown as { slug: string } | null)?.slug;
    if (!slug || !row.content) continue;
    const existing = topByFlavor.get(slug);
    const likes = row.like_count ?? 0;
    if (!existing || likes > existing.likes) {
      const imageUrl = (row.images as unknown as { url: string | null } | null)?.url ?? null;
      topByFlavor.set(slug, { content: row.content, likes, imageUrl });
    }
  }

  // --- Flavor fatigue: avg vote score per flavor per month ---
  const fatigueBuckets = new Map<string, Map<string, number[]>>();
  for (const row of rawVotes ?? []) {
    const slug = (
      row.captions as unknown as { humor_flavors: { slug: string } | null } | null
    )?.humor_flavors?.slug;
    const ts = (row as unknown as { created_datetime_utc: string | null }).created_datetime_utc;
    if (!slug || !ts) continue;
    const month = ts.slice(0, 7); // "YYYY-MM"
    if (!fatigueBuckets.has(slug)) fatigueBuckets.set(slug, new Map());
    const mb = fatigueBuckets.get(slug)!;
    if (!mb.has(month)) mb.set(month, []);
    mb.get(month)!.push(row.vote_value);
  }

  const fatigueSeries: FatigueSeries[] = Array.from(fatigueBuckets.entries())
    .map(([slug, monthMap]) => ({
      slug,
      points: Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, votes]) => ({
          month,
          avgVote: votes.reduce((a, b) => a + b, 0) / votes.length,
          count: votes.length,
        })),
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));

  // --- Most controversial captions ---
  type CaptionVoteBucket = { content: string; slug: string; imageUrl: string | null; votes: number[] };
  const captionVoteBuckets = new Map<string, CaptionVoteBucket>();

  for (const row of rawVotes ?? []) {
    const cap = row.captions as unknown as { id: string; content: string; humor_flavors: { slug: string } | null; images: { url: string } | null } | null;
    if (!cap?.id || !cap.content) continue;
    const slug = cap.humor_flavors?.slug ?? "unknown";
    if (!captionVoteBuckets.has(cap.id)) {
      captionVoteBuckets.set(cap.id, { content: cap.content, slug, imageUrl: cap.images?.url ?? null, votes: [] });
    }
    captionVoteBuckets.get(cap.id)!.votes.push(row.vote_value);
  }

  const controversialCaptions = Array.from(captionVoteBuckets.values())
    .filter((b) => b.votes.length >= 5)
    .map((b) => {
      const upvotes = b.votes.filter((v) => v > 0).length;
      const downvotes = b.votes.filter((v) => v < 0).length;
      const totalVotes = b.votes.length;
      const splitRatio = upvotes / totalVotes;
      return { ...b, upvotes, downvotes, totalVotes, splitRatio };
    })
    .filter((c) => c.splitRatio >= 0.4 && c.splitRatio <= 0.6)
    .sort((a, b) => b.totalVotes - a.totalVotes || Math.abs(0.5 - a.splitRatio) - Math.abs(0.5 - b.splitRatio));

  const summaryStats = [
    { label: "Total Captions", value: captionCount ?? 0, color: "violet" },
    { label: "Total Votes", value: voteCount ?? 0, color: "cyan" },
    { label: "Users", value: userCount ?? 0, color: "emerald" },
    { label: "Images", value: imageCount ?? 0, color: "amber" },
  ];

  // Only cards where a top caption actually exists
  const flavorCardsData = flavorStats
    .map((f) => ({ f, top: topByFlavor.get(f.slug) }))
    .filter(
      (x): x is { f: FlavorStat; top: { content: string; likes: number; imageUrl: string | null } } =>
        x.top !== undefined && x.f.upvotes !== 0 && x.f.downvotes !== 0
    );

  return (
    <div className="space-y-10">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-zinc-500 text-sm mt-1">
          Humor flavor performance
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryStats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-zinc-900 border border-zinc-800 px-5 py-4"
          >
            <p className="text-zinc-500 text-xs">{s.label}</p>
            <p className="text-2xl font-bold text-white mt-1">
              {s.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Best caption per flavor */}
      {flavorCardsData.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Best Caption per Flavor</h2>
            <p className="text-sm text-zinc-500 mt-0.5">
              Highest liked caption per style, with flavor analytics.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {flavorCardsData.map(({ f, top }) => (
              <div
                key={f.slug}
                className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-400 uppercase tracking-wide">
                    {f.slug}
                  </span>
                  <span className="text-xs text-zinc-600">
                    {f.captionCount} caption{f.captionCount !== 1 ? "s" : ""}
                  </span>
                </div>

                {/* Image */}
                {top.imageUrl && (
                  <div className="relative w-full h-36 rounded-xl overflow-hidden bg-zinc-800">
                    <Image
                      src={top.imageUrl}
                      alt={f.slug}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}

                {/* Best caption */}
                <p className="text-sm text-zinc-200 leading-relaxed">
                  &ldquo;{top.content}&rdquo;
                </p>

                {/* Analytics row */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800">
                  <div>
                    <p className="text-[10px] text-zinc-500">Avg vote</p>
                    <p className="text-xs font-medium text-white">{f.avgVote.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500">Upvotes</p>
                    <p className="text-xs font-medium text-emerald-400">{f.upvotes}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500">Downvotes</p>
                    <p className="text-xs font-medium text-red-400">{f.downvotes}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500">Avg likes</p>
                    <p className="text-xs font-medium text-white">{f.avgLikes.toFixed(1)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500">Shares</p>
                    <p className="text-xs font-medium text-white">{f.shareCount}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500">Consistency</p>
                    <p className="text-xs font-medium text-white">
                      {(f.consistency * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flavor fatigue */}
      {fatigueSeries.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Flavor Fatigue</h2>
            <p className="text-sm text-zinc-500 mt-0.5">
              Avg vote score per flavor over time. A declining trend means users
              are getting bored of that style.
            </p>
          </div>
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5">
            <FlavorFatigue data={fatigueSeries} />
          </div>
        </section>
      )}

      {/* Polarizing votes */}
      {controversialCaptions.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Polarizing Votes</h2>
            <p className="text-sm text-zinc-500 mt-0.5">
              Captions where votes fall between 40/60 and 60/40. Sorted by total votes so higher-volume splits surface first.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {controversialCaptions.map((c, i) => {
              const splitPct = c.totalVotes > 0 ? Math.round((c.upvotes / c.totalVotes) * 100) : 50;
              return (
                <div key={i} className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                      {c.slug}
                    </span>
                    <span className="text-xs text-zinc-600">{c.totalVotes} votes</span>
                  </div>

                  {c.imageUrl && (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden bg-zinc-800">
                      <Image
                        src={c.imageUrl}
                        alt={c.slug}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  )}

                  <p className="text-sm text-zinc-200 leading-relaxed">
                    &ldquo;{c.content}&rdquo;
                  </p>

                  <div className="pt-2 border-t border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden flex">
                        <div className="h-full bg-emerald-500" style={{ width: `${splitPct}%` }} />
                        <div className="h-full bg-red-500" style={{ width: `${100 - splitPct}%` }} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <p className="text-[10px] text-zinc-500">Upvotes</p>
                        <p className="text-xs font-medium text-emerald-400">{c.upvotes}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-500">Downvotes</p>
                        <p className="text-xs font-medium text-red-400">{c.downvotes}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-500">Split</p>
                        <p className="text-xs font-medium text-white">{splitPct}%/{100 - splitPct}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Formula saturation */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Formula Saturation</h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            % of captions per flavor that start with &ldquo;me&rdquo;,
            &ldquo;when&rdquo;, &ldquo;pov&rdquo;, etc. High saturation =
            creative stagnation.
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5">
          <div className="space-y-3">
            {flavorStats
              .slice()
              .sort((a, b) => b.formulaRate - a.formulaRate)
              .filter((f) => f.formulaRate > 0)
              .map((f) => (
                <div key={f.slug} className="flex items-center gap-4">
                  <span className="text-xs text-zinc-400 w-36 truncate shrink-0">
                    {f.slug}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        f.formulaRate > 0.5
                          ? "bg-red-500"
                          : f.formulaRate > 0.25
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${f.formulaRate * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-500 w-10 text-right shrink-0">
                    {(f.formulaRate * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
          </div>
          <div className="flex gap-4 mt-4 pt-4 border-t border-zinc-800">
            {[
              { color: "bg-emerald-500", label: "< 25% healthy" },
              { color: "bg-amber-500", label: "25-50% watch" },
              { color: "bg-red-500", label: "> 50% oversaturated" },
            ].map((l) => (
              <span key={l.label} className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className={`w-2 h-2 rounded-full ${l.color}`} />
                {l.label}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}