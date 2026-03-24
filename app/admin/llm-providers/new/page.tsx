import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function NewLLMProviderPage() {
  async function createProvider(formData: FormData) {
    "use server";
    const a = createAdminClient();
    const name = (formData.get("name") as string).trim();
    if (!name) redirect("/admin/llm-providers/new");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    await a.from("llm_providers").insert({ name, created_by_user_id: user?.id, modified_by_user_id: user?.id });
    redirect("/admin/llm-providers");
  }

  return (
    <div className="space-y-6 max-w-md">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/llm-providers"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; LLM Providers
        </Link>
        <h1 className="text-2xl font-bold text-white">New LLM Provider</h1>
      </div>

      <form action={createProvider} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-zinc-400">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="name"
            required
            placeholder="e.g. OpenAI, Anthropic..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
          >
            Create Provider
          </button>
          <Link
            href="/admin/llm-providers"
            className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
