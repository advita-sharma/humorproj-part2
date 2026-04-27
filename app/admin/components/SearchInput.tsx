"use client";

import { useRouter } from "next/navigation";

export default function SearchInput({
  basePath,
  paramName = "q",
  placeholder = "Search...",
  currentValue = "",
  extraParams = {},
}: {
  basePath: string;
  paramName?: string;
  placeholder?: string;
  currentValue?: string;
  extraParams?: Record<string, string>;
}) {
  const router = useRouter();

  const navigate = (val: string) => {
    const params = new URLSearchParams();
    if (val) params.set(paramName, val);
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  return (
    <input
      type="text"
      defaultValue={currentValue}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate(e.currentTarget.value);
      }}
      onBlur={(e) => navigate(e.currentTarget.value)}
      placeholder={placeholder}
      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-violet-500 w-64"
    />
  );
}
