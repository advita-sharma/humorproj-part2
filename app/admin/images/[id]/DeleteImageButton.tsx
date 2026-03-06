"use client";

export default function DeleteImageButton({
  action,
  captionCount,
}: {
  action: (formData: FormData) => Promise<void>;
  captionCount: number;
}) {
  return (
    <form action={action}>
      <button
        type="submit"
        className="px-4 py-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 text-sm hover:bg-red-600/30 transition-colors"
        onClick={(e) => {
          if (
            !confirm(
              `Delete this image? This cannot be undone. It has ${captionCount} caption(s).`
            )
          )
            e.preventDefault();
        }}
      >
        Delete Image
      </button>
    </form>
  );
}
