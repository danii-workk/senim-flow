export function TrustSection() {
  return (
    <div className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--muted)]">Доверие продавца</p>
            <h2 className="text-xl font-semibold">Senim Verified</h2>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Надежный продавец
          </span>
        </div>
        <div className="mt-5 grid gap-3">
          <div className="rounded-2xl bg-white/75 p-4">
            <p className="text-sm text-[var(--muted)]">Прогресс верификации</p>
            <div className="mt-3 h-3 rounded-full bg-stone-200">
              <div className="h-3 w-[72%] rounded-full bg-[var(--brand)]" />
            </div>
            <p className="mt-3 text-sm font-medium">72% завершено</p>
          </div>
          <div className="rounded-2xl bg-white/75 p-4">
            <p className="text-sm text-[var(--muted)]">Следующий шаг</p>
            <p className="mt-2 text-sm font-medium">
              Подключить историю доставок и документы бизнеса, чтобы открыть публичный trust badge.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <p className="text-sm text-[var(--muted)]">Почему это важно</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            "Trust badge повышает конверсию магазина в соцсетях и клиентском портале.",
            "Senim Score строится из реальных заказов, возвратов, обращений и статусов.",
            "В будущем сюда подключится антифрод и автоматический разбор проблем клиентов.",
            "Этот слой можно масштабировать в seller financing и risk scoring.",
          ].map((point) => (
            <div
              key={point}
              className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm font-medium"
            >
              {point}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
