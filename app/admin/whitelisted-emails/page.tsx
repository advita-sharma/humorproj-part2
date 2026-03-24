import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function WhitelistedEmailsPage() {
  const admin = createAdminClient();

  const { data: emails } = await admin
    .from("whitelist_email_addresses")
    .select("id, email_address, created_datetime_utc")
    .order("email_address", { ascending: true });

  async function addEmail(formData: FormData) {
    "use server";
    const a = createAdminClient();
    const email = (formData.get("email_address") as string).trim().toLowerCase();
    if (!email) redirect("/admin/whitelisted-emails");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("whitelist_email_addresses").insert({ email_address: email, created_by_user_id: user?.id, modified_by_user_id: user?.id });
    revalidatePath("/admin/whitelisted-emails");
  }

  async function deleteEmail(emailId: number) {
    "use server";
    const a = createAdminClient();
    await a.from("whitelist_email_addresses").delete().eq("id", emailId);
    revalidatePath("/admin/whitelisted-emails");
  }

  async function updateEmail(id: number, formData: FormData) {
    "use server";
    const a = createAdminClient();
    const email = (formData.get("email_address") as string).trim().toLowerCase();
    if (!email) {
      revalidatePath("/admin/whitelisted-emails");
      return;
    }
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("whitelist_email_addresses").update({ email_address: email, modified_by_user_id: user?.id }).eq("id", id);
    revalidatePath("/admin/whitelisted-emails");
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Whitelisted Emails</h1>
        <p className="text-zinc-500 text-sm mt-1">
          {(emails ?? []).length} email{(emails ?? []).length !== 1 ? "s" : ""} whitelisted
        </p>
      </div>

      {/* Add email form */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 space-y-3">
        <h2 className="text-sm font-medium text-zinc-300">Add Email Address</h2>
        <form action={addEmail} className="flex gap-2">
          <input
            type="email"
            name="email_address"
            required
            placeholder="user@example.com"
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors whitespace-nowrap"
          >
            Add Email
          </button>
        </form>
      </div>

      {/* Email list */}
      <div className="rounded-2xl border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Email Address</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium w-28">Added</th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {(emails ?? []).map((e) => {
              const deleteBound = deleteEmail.bind(null, e.id);
              const updateBound = updateEmail.bind(null, e.id);
              return (
                <tr key={e.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <form action={updateBound} className="flex items-center gap-1">
                      <input
                        name="email_address"
                        defaultValue={e.email_address}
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
                    {e.created_datetime_utc
                      ? new Date(e.created_datetime_utc).toLocaleDateString()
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

      {(emails ?? []).length === 0 && (
        <p className="text-zinc-500 text-sm text-center py-8">No whitelisted emails configured.</p>
      )}
    </div>
  );
}
