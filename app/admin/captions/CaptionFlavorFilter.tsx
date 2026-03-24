"use client";

import { useRouter } from "next/navigation";

export default function CaptionFlavorFilter({
  flavors,
  currentFlavor,
}: {
  flavors: { id: number; slug: string }[];
  currentFlavor: string | undefined;
}) {
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      router.push(`/admin/captions?flavor=${value}`);
    } else {
      router.push("/admin/captions");
    }
  };

  return (
    <select
      value={currentFlavor ?? ""}
      onChange={handleChange}
      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-violet-500"
    >
      <option value="">All flavors</option>
      {flavors.map((f) => (
        <option key={f.id} value={f.slug}>
          {f.slug}
        </option>
      ))}
    </select>
  );
}
