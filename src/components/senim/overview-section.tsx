import {
  AnalyticsSnapshot,
  Napominka,
  formatAmount,
  formatDate,
  formatPercent,
} from "@/lib/senim-data";

type Kpi = {
  label: string;
  value: string;
  delta: string;
};

export type OperationsPulseCard = {
  label: string;
  value: string;
  hint: string;
  tone: "good" | "warn" | "bad" | "neutral";
};

export type ControlActionCard = {
  label: string;
  hint: string;
  action: () => void;
};

type OverviewSectionProps = {
  kpis: Kpi[];
  analytics: AnalyticsSnapshot;
  operationsPulse: OperationsPulseCard[];
  managerNotes: string[];
  controlActions: ControlActionCard[];
  settingsForm: { profitMarginPercent: string; monthlyProfitGoal: string };
  smartSignals: string[];
  napominki: Napominka[];
  canEditSettings: boolean;
  isSavingSettings: boolean;
  onSettingsFormChange: <K extends "profitMarginPercent" | "monthlyProfitGoal">(
    key: K,
    value: { profitMarginPercent: string; monthlyProfitGoal: string }[K],
  ) => void;
  onSaveSettings: () => void;
};

function dueToneClass(done: boolean) {
  return done ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800";
}

function pulseToneClass(tone: OperationsPulseCard["tone"]) {
  if (tone === "good") return "border-emerald-200 bg-emerald-50 text-emerald-900";
  if (tone === "warn") return "border-amber-200 bg-amber-50 text-amber-900";
  if (tone === "bad") return "border-rose-200 bg-rose-50 text-rose-900";
  return "border-[var(--line)] bg-[var(--background)] text-[var(--foreground)]";
}

export function OverviewSection({
  kpis,
  analytics,
  operationsPulse,
  managerNotes,
  controlActions,
  settingsForm,
  smartSignals,
  napominki,
  canEditSettings,
  isSavingSettings,
  onSettingsFormChange,
  onSaveSettings,
}: OverviewSectionProps) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-4 shadow-[var(--shadow)]"
          >
            <p className="text-xs text-[var(--muted)] md:text-sm">{kpi.label}</p>
            <p className="mt-2 text-2xl font-semibold md:text-3xl">{kpi.value}</p>
            <p className="mt-2 text-xs font-medium text-[var(--brand)] md:text-sm">
              {kpi.delta}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 2xl:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-4">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Прибыль магазина</p>
                <h2 className="text-xl font-semibold">Общий счетчик прибыли</h2>
              </div>
              <div className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                Цель: {formatAmount(analytics.monthlyProfitGoal)}
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <MetricCard label="Подтвержденная выручка" value={formatAmount(analytics.realizedRevenue)} />
              <MetricCard label="Оценка прибыли" value={formatAmount(analytics.estimatedProfit)} />
              <MetricCard label="Средний чек" value={formatAmount(analytics.averageOrderValue)} />
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/85 p-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium">Прогресс к цели по прибыли</p>
                <span className="text-sm font-semibold text-[var(--brand)]">
                  {formatPercent(analytics.goalProgress)}
                </span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#0f766e,#14b8a6)] transition-[width] duration-500"
                  style={{ width: `${Math.max(6, analytics.goalProgress)}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">
                Маржа магазина сейчас зашита на уровне {analytics.profitMarginPercent}%.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <MiniCard
              title="Точка роста"
              value={analytics.topChannel}
              text="Самый сильный канал по денежному потоку прямо сейчас."
            />
            <MiniCard
              title="Топ-клиент"
              value={analytics.topCustomerName}
              text={`${formatAmount(analytics.topCustomerValue)} жизненной ценности.`}
            />
            <MiniCard
              title="Повторные покупки"
              value={String(analytics.repeatCustomers)}
              text="Клиентов вернулись за следующей покупкой."
            />
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Operations pulse</p>
                <h3 className="text-xl font-semibold">Управленческий ритм команды</h3>
              </div>
              <div className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                Founder / Manager view
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
              {operationsPulse.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl border p-4 ${pulseToneClass(item.tone)}`}
                >
                  <p className="text-xs uppercase tracking-[0.16em] opacity-75">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{item.value}</p>
                  <p className="mt-2 text-sm leading-6 opacity-85">{item.hint}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 xl:grid-cols-3">
              {managerNotes.map((note) => (
                <div
                  key={note}
                  className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm leading-6 text-[var(--foreground-muted)]"
                >
                  {note}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Control center</p>
                <h3 className="text-xl font-semibold">Быстрые действия founder / manager</h3>
              </div>
              <div className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                Быстрый переход без ручного поиска
              </div>
            </div>

            <div className="mt-5 grid gap-3 xl:grid-cols-2">
              {controlActions.map((card) => (
                <button
                  key={card.label}
                  className="bubble-button rounded-[22px] border border-[var(--line)] bg-white/80 p-4 text-left transition hover:border-[var(--line-strong)]"
                  type="button"
                  onClick={card.action}
                >
                  <p className="text-sm font-semibold text-[var(--foreground)]">{card.label}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                    {card.hint}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <p className="text-sm text-[var(--muted)]">Умные сигналы</p>
            <div className="mt-4 space-y-3">
              {smartSignals.map((signal) => (
                <div
                  key={signal}
                  className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm font-medium"
                >
                  {signal}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <p className="text-sm text-[var(--muted)]">Настройки прибыли</p>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Маржа магазина, %</span>
                <input
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  inputMode="numeric"
                  value={settingsForm.profitMarginPercent}
                  onChange={(event) =>
                    onSettingsFormChange("profitMarginPercent", event.target.value)
                  }
                  disabled={isSavingSettings || !canEditSettings}
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Месячная цель по прибыли, KZT</span>
                <input
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  inputMode="numeric"
                  value={settingsForm.monthlyProfitGoal}
                  onChange={(event) =>
                    onSettingsFormChange("monthlyProfitGoal", event.target.value)
                  }
                  disabled={isSavingSettings || !canEditSettings}
                />
              </label>
              <button
                className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                type="button"
                onClick={onSaveSettings}
                disabled={isSavingSettings || !canEditSettings}
              >
                {isSavingSettings
                  ? "Сохраняем..."
                  : canEditSettings
                    ? "Обновить модель прибыли"
                    : "Только admin может менять настройки"}
              </button>
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-[var(--muted)]">Ближайшие follow-up задачи</p>
              <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
                {napominki.length}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {napominki.length > 0 ? (
                napominki.map((napominka) => (
                  <div
                    key={napominka.id}
                    className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{napominka.title}</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {napominka.customer || "Без привязки к клиенту"} · {napominka.kanal}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${dueToneClass(
                          napominka.done,
                        )}`}
                      >
                        {napominka.done ? "Готово" : formatDate(napominka.dueAt)}
                      </span>
                    </div>
                    {napominka.note ? (
                      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                        {napominka.note}
                      </p>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/65 p-4 text-sm text-[var(--muted)]">
                  Пока нет follow-up задач. Их удобно заводить в разделе интеграций.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/75 p-4">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-xl font-semibold">{value}</p>
    </div>
  );
}

function MiniCard({
  title,
  value,
  text,
}: {
  title: string;
  value: string;
  text: string;
}) {
  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
      <p className="text-sm text-[var(--muted)]">{title}</p>
      <h3 className="mt-2 text-xl font-semibold">{value}</h3>
      <p className="mt-2 text-sm text-[var(--muted)]">{text}</p>
    </div>
  );
}
