import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createAdminClient();

  const [
    { data: profile },
    { count: captionCount },
    { count: imageCount },
    { count: captionRequestCount },
  ] = await Promise.all([
    admin.from("profiles").select("*").eq("id", id).single(),
    admin.from("captions").select("id", { count: "exact", head: true }).eq("profile_id", id),
    admin.from("images").select("id", { count: "exact", head: true }).eq("profile_id", id),
    admin.from("caption_requests").select("id", { count: "exact", head: true }).eq("profile_id", id),
  ]);

  if (!profile) redirect("/admin/users");

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/users"
          className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors"
        >
          &larr; Users
        </Link>
        <h1 className="text-2xl font-bold text-white">User Detail</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <p className="text-2xl font-bold text-white">{captionCount ?? 0}</p>
          <p className="text-xs text-zinc-500 mt-1">Captions</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <p className="text-2xl font-bold text-white">{imageCount ?? 0}</p>
          <p className="text-xs text-zinc-500 mt-1">Images</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-center">
          <p className="text-2xl font-bold text-white">{captionRequestCount ?? 0}</p>
          <p className="text-xs text-zinc-500 mt-1">Caption Requests</p>
        </div>
      </div>

      {/* Profile details */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <h2 className="text-sm font-medium text-zinc-300">Profile</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">First Name</p>
            <p className="text-zinc-200">{profile.first_name ?? <span className="text-zinc-600 italic">—</span>}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Last Name</p>
            <p className="text-zinc-200">{profile.last_name ?? <span className="text-zinc-600 italic">—</span>}</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Email</p>
            <p className="text-zinc-200 font-mono text-xs">{profile.email ?? "—"}</p>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Flags</p>
          <div className="flex gap-2 flex-wrap">
            {profile.is_superadmin && (
              <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 text-xs font-medium">superadmin</span>
            )}
            {profile.is_in_study && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-medium">in study</span>
            )}
            {profile.is_matrix_admin && (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 text-xs font-medium">matrix admin</span>
            )}
            {!profile.is_superadmin && !profile.is_in_study && !profile.is_matrix_admin && (
              <span className="text-zinc-600 text-xs italic">no flags</span>
            )}
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-4 space-y-2 text-xs text-zinc-500">
          <p><span className="text-zinc-400">ID:</span> <span className="font-mono">{profile.id}</span></p>
          <p>
            <span className="text-zinc-400">Joined:</span>{" "}
            {profile.created_datetime_utc
              ? new Date(profile.created_datetime_utc).toLocaleString()
              : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
