import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function HumorMixPage() {
  const admin = createAdminClient();

  const { data: mixes, count } = await admin
    .from("humor_flavor_mix")
    .select("id, caption_count, created_datetime_utc, humor_flavor_id, humor_flavors(slug)", {
      count: "exact",
    })
    .order("id", { ascending: true });

  async function updateCaptionCount(mixId: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const captionCount = parseInt(formData.get("caption_count") as string, 10);
    if (isNaN(captionCount) || captionCount < 0) {
      redirect("/admin/humor-mix");
    }
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("humor_flavor_mix").update({ caption_count: captionCount, modified_by_user_id: user?.id }).eq("id", mixId);
    revalidatePath("/admin/humor-mix");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Humor Mix</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {count?.toLocaleString() ?? 0} mix entries
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-16">ID</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Flavor</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Caption Count</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(mixes ?? []).map((m) => {
              const flavor = m.humor_flavors as unknown as { slug: string } | null;
              const updateBound = updateCaptionCount.bind(null, m.id);
              return (
                <tr key={m.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 text-zinc-500 font-mono text-xs">{m.id}</td>
                  <td className="px-4 py-3 text-violet-300 font-mono text-xs">
                    {flavor?.slug ?? <span className="text-zinc-600">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <form action={updateBound} className="flex items-center gap-2">
                      <input
                        type="number"
                        name="caption_count"
                        defaultValue={m.caption_count ?? 0}
                        min={0}
                        className="w-20 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-medium hover:bg-violet-500 transition-colors"
                      >
                        Save
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                    {m.created_datetime_utc
                      ? new Date(m.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(mixes ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-12">No humor mix entries found.</p>
      )}
    </div>
  );
}
