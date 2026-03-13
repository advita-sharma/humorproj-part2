"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart2,
  Users,
  Image,
  MessageSquare,
  Drama,
  ClipboardList,
  Sliders,
  BookOpen,
  Inbox,
  PenLine,
  Bot,
  Zap,
  Link2,
  FileText,
  Globe,
  Mail,
  LogOut,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
  exact?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Analytics", Icon: BarChart2, exact: true },
      { href: "/admin/users", label: "Users", Icon: Users },
      { href: "/admin/images", label: "Images", Icon: Image },
      { href: "/admin/captions", label: "Captions", Icon: MessageSquare },
    ],
  },
  {
    label: "Config",
    items: [
      { href: "/admin/humor-flavors", label: "Humor Flavors", Icon: Drama },
      { href: "/admin/humor-flavor-steps", label: "Flavor Steps", Icon: ClipboardList },
      { href: "/admin/humor-mix", label: "Humor Mix", Icon: Sliders },
      { href: "/admin/terms", label: "Terms", Icon: BookOpen },
      { href: "/admin/caption-requests", label: "Caption Requests", Icon: Inbox },
      { href: "/admin/caption-examples", label: "Caption Examples", Icon: PenLine },
    ],
  },
  {
    label: "LLM",
    items: [
      { href: "/admin/llm-models", label: "LLM Models", Icon: Bot },
      { href: "/admin/llm-providers", label: "LLM Providers", Icon: Zap },
      { href: "/admin/llm-prompt-chains", label: "Prompt Chains", Icon: Link2 },
      { href: "/admin/llm-responses", label: "LLM Responses", Icon: FileText },
    ],
  },
  {
    label: "Access",
    items: [
      { href: "/admin/allowed-domains", label: "Allowed Domains", Icon: Globe },
      { href: "/admin/whitelisted-emails", label: "Whitelisted Emails", Icon: Mail },
    ],
  },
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
    <aside className="w-52 shrink-0 border-r border-zinc-800 flex flex-col bg-[#09090b] overflow-y-auto">
      <div className="p-5 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0">
            <ShieldCheck size={14} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">Admin</p>
            <p className="text-[10px] text-zinc-500 truncate">{userName}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, Icon, exact }) => {
                const isActive = exact
                  ? pathname === href
                  : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-violet-500/15 text-violet-300 font-medium"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
                    }`}
                  >
                    <Icon
                      size={15}
                      className={isActive ? "text-violet-400" : "text-zinc-500 group-hover:text-zinc-300"}
                    />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-800 space-y-3">
        <p className="text-[10px] text-zinc-600">Funniest 67 Admin</p>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors"
        >
          <LogOut size={14} className="text-zinc-500" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
