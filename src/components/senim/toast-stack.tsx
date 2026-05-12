"use client";

type ToastTone = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  tone: ToastTone;
  title: string;
  message: string;
};

type ToastStackProps = {
  items: ToastItem[];
};

function toneClass(tone: ToastTone) {
  if (tone === "success") return "border-emerald-200/70 bg-emerald-50/95 text-emerald-900";
  if (tone === "error") return "border-rose-200/70 bg-rose-50/95 text-rose-900";
  return "border-sky-200/70 bg-sky-50/95 text-sky-900";
}

export function ToastStack({ items }: ToastStackProps) {
  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(420px,calc(100vw-2rem))] flex-col gap-3">
      {items.map((item) => (
        <article
          key={item.id}
          className={`toast-card pointer-events-auto rounded-[22px] border px-4 py-3 shadow-[var(--shadow-soft)] backdrop-blur-xl ${toneClass(item.tone)}`}
        >
          <p className="text-sm font-semibold">{item.title}</p>
          <p className="mt-1 text-sm leading-6 opacity-90">{item.message}</p>
        </article>
      ))}
    </div>
  );
}
