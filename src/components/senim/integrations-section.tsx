import {
  Channel,
  Customer,
  Integraciya,
  Napominka,
  NapominkaFormState,
  channelOptions,
  formatDate,
} from "@/lib/senim-data";

type IntegrationsSectionProps = {
  integrations: Integraciya[];
  followUps: Napominka[];
  customers: Customer[];
  napominkaForm: NapominkaFormState;
  isSavingNapominka: boolean;
  pendingNapominkaId: string | null;
  pendingIntegraciyaId: string | null;
  onNapominkaFormChange: <K extends keyof NapominkaFormState>(
    key: K,
    value: NapominkaFormState[K],
  ) => void;
  onSaveNapominka: () => void;
  onToggleNapominka: (napominkaId: string, done: boolean) => void;
  onToggleIntegraciya: (integrId: string) => void;
};

function statusToneClass(isEnabled: boolean) {
  return isEnabled
    ? "bg-emerald-100 text-emerald-800"
    : "bg-stone-200 text-stone-700";
}

function kanalToneClass(kanal: Channel) {
  if (kanal === "WhatsApp") return "bg-emerald-100 text-emerald-800";
  if (kanal === "Instagram") return "bg-fuchsia-100 text-fuchsia-800";
  if (kanal === "Kaspi") return "bg-rose-100 text-rose-800";
  return "bg-sky-100 text-sky-800";
}

export function IntegrationsSection({
  integrations,
  followUps,
  customers,
  napominkaForm,
  isSavingNapominka,
  pendingNapominkaId,
  pendingIntegraciyaId,
  onNapominkaFormChange,
  onSaveNapominka,
  onToggleNapominka,
  onToggleIntegraciya,
}: IntegrationsSectionProps) {
  const aktivNapominki = followUps.filter((napominka) => !napominka.done);
  const zakrytyeNapominki = followUps.filter((napominka) => napominka.done).slice(0, 4);

  return (
    <div className="grid gap-4 2xl:grid-cols-[1.05fr_0.95fr]">
      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Интеграционный центр</p>
              <h2 className="text-xl font-semibold">Каналы и точки подключения</h2>
            </div>
            <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
              {integrations.length} каналов
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {integrations.map((integraciya) => (
              <div
                key={integraciya.id}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold">{integraciya.title}</p>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${kanalToneClass(
                          integraciya.kanal,
                        )}`}
                      >
                        {integraciya.kanal}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusToneClass(
                          integraciya.isEnabled,
                        )}`}
                      >
                        {integraciya.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {integraciya.note || "Канал готов к активации и первой связке с Senim Flow."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                      <span className="rounded-full bg-stone-100 px-2.5 py-1">
                        webhook: {integraciya.webhookPath || "не задан"}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-1">
                        аккаунт: {integraciya.accountLabel || "не привязан"}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-1">
                        синхронизация:{" "}
                        {integraciya.lastSyncAt ? formatDate(integraciya.lastSyncAt) : "еще не было"}
                      </span>
                    </div>
                  </div>

                  <button
                    className={`bubble-button rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      integraciya.isEnabled
                        ? "border border-rose-200 bg-rose-50 text-rose-700"
                        : "bg-[var(--brand)] text-white hover:bg-[var(--brand-strong)]"
                    }`}
                    type="button"
                    onClick={() => onToggleIntegraciya(integraciya.id)}
                    disabled={pendingIntegraciyaId === integraciya.id}
                  >
                    {pendingIntegraciyaId === integraciya.id
                      ? "Обновляем..."
                      : integraciya.isEnabled
                        ? "Отключить"
                        : "Активировать"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Что уже заложено</p>
              <h2 className="text-xl font-semibold">Переход к реальным интеграциям</h2>
            </div>
            <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
              Stage 4
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {[
              "WhatsApp и Instagram уже оформлены как реальные сущности с состоянием подключения.",
              "Follow-up задачи теперь живут рядом с каналами, а не отдельной статичной секцией.",
              "Следующий шаг после этого слоя — webhook-ready обработчики и inbox сценарии.",
              "Структура стала ближе к тому, как это действительно пишут в небольшом живом SaaS.",
            ].map((punkt) => (
              <div
                key={punkt}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm font-medium"
              >
                {punkt}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Webhook-ready слой</p>
              <h2 className="text-xl font-semibold">Новые точки входа</h2>
            </div>
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
              Stage 10
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {[
              { title: "Универсальный intake", path: "/api/inbox/intake" },
              { title: "WhatsApp webhook", path: "/api/webhooks/whatsapp" },
              { title: "Instagram webhook", path: "/api/webhooks/instagram" },
            ].map((item) => (
              <div
                key={item.path}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
              >
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-2 rounded-xl bg-stone-100 px-3 py-2 font-mono text-xs text-stone-700">
                  {item.path}
                </p>
              </div>
            ))}
          </div>

          <p className="section-caption mt-4">
            Для внешнего webhook-входа используется заголовок <code>x-senim-webhook-secret</code>,
            а для ручной проверки без внешних сервисов можно использовать тестовый intake прямо в
            разделе inbox-ов.
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Follow-up очередь</p>
              <h2 className="text-xl font-semibold">Добавить напоминание</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {aktivNapominki.length} активных
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Заголовок</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                placeholder="Например, дожать оплату по заказу"
                value={napominkaForm.title}
                onChange={(event) => onNapominkaFormChange("title", event.target.value)}
                disabled={isSavingNapominka}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Канал</span>
                <select
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  value={napominkaForm.kanal}
                  onChange={(event) =>
                    onNapominkaFormChange("kanal", event.target.value as Channel)
                  }
                  disabled={isSavingNapominka}
                >
                  {channelOptions.map((kanal) => (
                    <option key={kanal} value={kanal}>
                      {kanal}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Дата и время</span>
                <input
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  type="datetime-local"
                  value={napominkaForm.dueAt}
                  onChange={(event) => onNapominkaFormChange("dueAt", event.target.value)}
                  disabled={isSavingNapominka}
                />
              </label>
            </div>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Клиент</span>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={napominkaForm.customerId}
                onChange={(event) => onNapominkaFormChange("customerId", event.target.value)}
                disabled={isSavingNapominka}
              >
                <option value="">Без привязки к клиенту</option>
                {customers.map((klient) => (
                  <option key={klient.id} value={klient.id}>
                    {klient.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Комментарий</span>
              <textarea
                className="min-h-[88px] rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                placeholder="Что именно нужно сделать и что важно не забыть."
                value={napominkaForm.note}
                onChange={(event) => onNapominkaFormChange("note", event.target.value)}
                disabled={isSavingNapominka}
              />
            </label>

            <button
              className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
              type="button"
              onClick={onSaveNapominka}
              disabled={isSavingNapominka}
            >
              {isSavingNapominka ? "Сохраняем..." : "Добавить напоминание"}
            </button>
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Активные follow-up задачи</p>
          <div className="mt-4 space-y-3">
            {aktivNapominki.length > 0 ? (
              aktivNapominki.map((napominka) => (
                <div
                  key={napominka.id}
                  className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">{napominka.title}</p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${kanalToneClass(
                            napominka.kanal,
                          )}`}
                        >
                          {napominka.kanal}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {napominka.customer || "Без клиента"} · срок {formatDate(napominka.dueAt)}
                      </p>
                      {napominka.note ? (
                        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                          {napominka.note}
                        </p>
                      ) : null}
                    </div>

                    <button
                      className="bubble-button rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700"
                      type="button"
                      onClick={() => onToggleNapominka(napominka.id, true)}
                      disabled={pendingNapominkaId === napominka.id}
                    >
                      {pendingNapominkaId === napominka.id ? "Обновляем..." : "Отметить выполненным"}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/65 p-4 text-sm text-[var(--muted)]">
                Активных задач пока нет. Можно завести первое follow-up напоминание справа.
              </div>
            )}
          </div>
        </div>

        {zakrytyeNapominki.length > 0 ? (
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <p className="text-sm text-[var(--muted)]">Недавно закрыто</p>
            <div className="mt-4 space-y-3">
              {zakrytyeNapominki.map((napominka) => (
                <div
                  key={napominka.id}
                  className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{napominka.title}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {napominka.customer || "Без клиента"} · {napominka.kanal}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-emerald-800">
                      Готово
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
