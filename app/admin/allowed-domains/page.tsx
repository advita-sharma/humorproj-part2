import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function AllowedDomainsPage() {
  const admin = createAdminClient();

  const { data: domains } = await admin
    .from("allowed_signup_domains")
    .select("id, apex_domain, created_datetime_utc")
    .order("apex_domain", { ascending: true });

  async function addDomain(formData: FormData) {
    "use server";
    const a = createAdminClient();
    const domain = (formData.get("apex_domain") as string).trim().toLowerCase();
    if (!domain) redirect("/admin/allowed-domains");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("allowed_signup_domains").insert({ apex_domain: domain, created_by_user_id: user?.id, modified_by_user_id: user?.id });
    revalidatePath("/admin/allowed-domains");
  }

  async function deleteDomain(domainId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("allowed_signup_domains").delete().eq("id", domainId);
    revalidatePath("/admin/allowed-domains");
  }

  async function updateDomain(id: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const domain = (formData.get("apex_domain") as string).trim().toLowerCase();
    if (!domain) {
      revalidatePath("/admin/allowed-domains");
      return;
    }
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("allowed_signup_domains").update({ apex_domain: domain, modified_by_user_id: user?.id }).eq("id", id);
    revalidatePath("/admin/allowed-domains");
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Allowed Domains</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {(domains ?? []).length} domain{(domains ?? []).length !== 1 ? "s" : ""} allowed for signup
        </p>
      </div>

      {/* Add domain form */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 space-y-3">
        <h2 className="text-sm font-medium text-zinc-300">Add Domain</h2>
        <form action={addDomain} className="flex gap-2">
          <input
            type="text"
            name="apex_domain"
            required
            placeholder="example.com"
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors whitespace-nowrap"
          >
            Add Domain
          </button>
        </form>
      </div>

      {/* Domains list */}
      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Domain</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-28">Added</th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(domains ?? []).map((d) => {
              const deleteBound = deleteDomain.bind(null, d.id);
              const updateBound = updateDomain.bind(null, d.id);
              return (
                <tr key={d.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <form action={updateBound} className="flex items-center gap-1">
                      <input
                        name="apex_domain"
                        defaultValue={d.apex_domain}
                        className="bg-transparent border-b border-zinc-700 focus:border-violet-500 text-zinc-200 font-mono text-sm px-1 py-0.5 focus:outline-none w-full"
                      />
                      <button
                        type="submit"
                        className="text-xs text-violet-400 hover:text-violet-300 ml-2 whitespace-nowrap"
                      >
                        Save
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                    {d.created_datetime_utc
                      ? new Date(d.created_datetime_utc).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteBound}>
                      <button
                        type="submit"
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(domains ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-8">No allowed domains configured.</p>
      )}
    </div>
  );
}
