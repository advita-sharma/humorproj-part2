"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  { href: "/admin", label: "Analytics", icon: "&#9699;", exact: true },
  { href: "/admin/users", label: "Users", icon: "&#128100;" },
  { href: "/admin/images", label: "Images", icon: "&#128444;" },
  { href: "/admin/captions", label: "Captions", icon: "&#128172;" },
];

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <aside className="w-52 shrink-0 border-r border-zinc-800 flex flex-col bg-[#09090b]">
      <div className="p-5 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-sm shrink-0">
            &#128272;
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">Admin</p>
            <p className="text-[10px] text-zinc-500 truncate">{userName}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-violet-500/15 text-violet-300 font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
              }`}
            >
              <span
                className="text-base w-5 text-center"
                dangerouslySetInnerHTML={{ __html: item.icon }}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-zinc-800 space-y-3">
        <p className="text-[10px] text-zinc-600">Funniest 67 Admin</p>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors"
        >
          <span className="text-base w-5 text-center">&#x2192;</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}