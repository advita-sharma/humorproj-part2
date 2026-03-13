"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface PaginationProps {
  currentPage: number;   // 0-indexed
  totalPages?: number;   // optional — omit when count is unknown
  hasNextPage?: boolean; // used when totalPages is unknown
  basePath: string;
  extraParams?: Record<string, string>;
}

export default function Pagination({ currentPage, totalPages, hasNextPage, basePath, extraParams = {} }: PaginationProps) {
  const router = useRouter();
  const [inputVal, setInputVal] = useState(String(currentPage + 1));

  // Simple prev/next mode when total is unknown
  const unknownMode = totalPages === undefined;
  const canGoNext = unknownMode ? (hasNextPage ?? false) : currentPage < (totalPages ?? 1) - 1;
  const canGoPrev = currentPage > 0;

  if (!canGoPrev && !canGoNext) return null;
  if (!unknownMode && (totalPages ?? 0) <= 1) return null;

  const buildUrl = (p: number) =>
    basePath +
    "?page=" +
    p +
    Object.entries(extraParams)
      .map(([k, v]) => (v ? `&${k}=${v}` : ""))
      .join("");

  const navigate = (p: number) => {
    const maxPage = totalPages !== undefined ? totalPages - 1 : p;
    const clamped = Math.max(0, Math.min(maxPage, p));
    router.push(buildUrl(clamped));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const parsed = parseInt(inputVal, 10);
      if (!isNaN(parsed)) {
        navigate(parsed - 1);
      }
    }
  };

  const handleBlur = () => {
    const parsed = parseInt(inputVal, 10);
    if (!isNaN(parsed)) {
      navigate(parsed - 1);
    }
  };

  const btnClass = "px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors";
  const disabledClass = "px-3 py-1.5 rounded-lg bg-zinc-900 text-zinc-700 text-sm cursor-not-allowed";
  const inputClass = "w-12 text-center px-1 py-1.5 rounded-lg bg-violet-600/20 border border-violet-500/50 text-violet-300 text-sm focus:outline-none focus:border-violet-400";

  if (unknownMode) {
    // Simple prev / page# / next when total is unknown
    return (
      <div className="flex items-center gap-2">
        {canGoPrev ? (
          <a href={buildUrl(currentPage - 1)} className={btnClass}>&#8592;</a>
        ) : (
          <span className={disabledClass}>&#8592;</span>
        )}
        <span className="px-3 py-1.5 rounded-lg bg-violet-600/20 border border-violet-500/50 text-violet-300 text-sm">
          {currentPage + 1}
        </span>
        {canGoNext ? (
          <a href={buildUrl(currentPage + 1)} className={btnClass}>&#8594;</a>
        ) : (
          <span className={disabledClass}>&#8594;</span>
        )}
      </div>
    );
  }

  const pages = totalPages!;

  return (
    <div className="flex items-center gap-2">
      {/* Left arrow */}
      {currentPage === 0 ? (
        <span className={disabledClass}>&#8592;</span>
      ) : (
        <a href={buildUrl(currentPage - 1)} className={btnClass}>&#8592;</a>
      )}

      {/* Page 1 button */}
      {currentPage > 1 && (
        <a href={buildUrl(0)} className={btnClass}>1</a>
      )}
      {currentPage > 2 && (
        <span className="text-zinc-600 text-sm">...</span>
      )}

      {/* Previous page */}
      {currentPage > 1 && (
        <a href={buildUrl(currentPage - 1)} className={btnClass}>{currentPage}</a>
      )}

      {/* Current page input */}
      <input
        type="number"
        className={inputClass}
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        min={1}
        max={pages}
      />

      {/* Next page */}
      {currentPage < pages - 2 && (
        <a href={buildUrl(currentPage + 1)} className={btnClass}>{currentPage + 2}</a>
      )}

      {/* ... last page */}
      {currentPage < pages - 2 && (
        <span className="text-zinc-600 text-sm">...</span>
      )}
      {currentPage < pages - 2 && (
        <a href={buildUrl(pages - 1)} className={btnClass}>{pages}</a>
      )}

      {/* Right arrow */}
      {currentPage === pages - 1 ? (
        <span className={disabledClass}>&#8594;</span>
      ) : (
        <a href={buildUrl(currentPage + 1)} className={btnClass}>&#8594;</a>
      )}
    </div>
  );
}
