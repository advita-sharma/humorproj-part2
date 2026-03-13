import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LLMResponseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from: fromChainId } = await searchParams;
  const admin = createAdminClient();

  const { data: response } = await admin
    .from("llm_model_responses")
    .select(`*, llm_models(name, provider_model_id), humor_flavors(slug)`)
    .eq("id", id)
    .single();

  if (!response) redirect("/admin/llm-responses");

  const model = response.llm_models as unknown as {
    name: string;
    provider_model_id: string | null;
  } | null;
  const flavor = response.humor_flavors as unknown as { slug: string } | null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link
          href={fromChainId ? `/admin/llm-prompt-chains/${fromChainId}` : "/admin/llm-responses"}
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; {fromChainId ? "Prompt Chain" : "LLM Responses"}
        </Link>
        <h1 className="text-2xl font-bold text-white">LLM Response Detail</h1>
      </div>

      {/* Metadata */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Model</p>
            <p className="text-zinc-200">{model?.name ?? <span className="text-zinc-600">—</span>}</p>
            {model?.provider_model_id && (
              <p className="text-zinc-500 font-mono text-xs mt-0.5">{model.provider_model_id}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Flavor</p>
            {flavor?.slug ? (
              <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 text-xs">{flavor.slug}</span>
            ) : (
              <span className="text-zinc-600 text-xs">—</span>
            )}
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Processing Time</p>
            <p className="text-zinc-200">
              {response.processing_time_seconds != null
                ? `${Number(response.processing_time_seconds).toFixed(2)}s`
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Temperature</p>
            <p className="text-zinc-200">{response.llm_temperature ?? "—"}</p>
          </div>
          {response.caption_request_id && (
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Caption Request ID</p>
              <p className="text-zinc-400 font-mono text-xs">{response.caption_request_id}</p>
            </div>
          )}
          {response.llm_prompt_chain_id && (
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Prompt Chain ID</p>
              <p className="text-zinc-400 font-mono text-xs">{response.llm_prompt_chain_id}</p>
            </div>
          )}
        </div>
        <div className="border-t border-zinc-800 pt-3 text-xs text-zinc-500 space-y-1">
          <p><span className="text-zinc-400">ID:</span> <span className="font-mono">{response.id}</span></p>
          <p>
            <span className="text-zinc-400">Created:</span>{" "}
            {response.created_datetime_utc
              ? new Date(response.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>
      </div>

      {/* System Prompt */}
      {response.llm_system_prompt && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-zinc-400">System Prompt</h2>
          <pre className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-xs text-zinc-300 font-mono whitespace-pre-wrap overflow-auto max-h-64">
            {response.llm_system_prompt}
          </pre>
        </div>
      )}

      {/* User Prompt */}
      {response.llm_user_prompt && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-zinc-400">User Prompt</h2>
          <pre className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-xs text-zinc-300 font-mono whitespace-pre-wrap overflow-auto max-h-64">
            {response.llm_user_prompt}
          </pre>
        </div>
      )}

      {/* Model Response */}
      <div className="space-y-2">
        <h2 className="text-sm font-medium text-zinc-400">Model Response</h2>
        <pre className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-xs text-zinc-300 font-mono whitespace-pre-wrap overflow-auto max-h-96">
          {response.llm_model_response
            ? String(response.llm_model_response)
            : <span className="text-zinc-700 italic">empty</span>}
        </pre>
      </div>
    </div>
  );
}
