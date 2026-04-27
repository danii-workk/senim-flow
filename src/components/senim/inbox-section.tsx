import { InboxItem, InboxSnapshot } from "@/lib/senim-data";
import { formatAmount, formatDateTime } from "@/lib/senim-data";

type InboxSectionProps = {
  snapshot: InboxSnapshot;
  pendingNapominkaId: string | null;
  pendingStatusOrderId: string | null;
  pendingObrashenieId: string | null;
  onRunAction: (item: InboxItem) => void;
  onOpenSource: (item: InboxItem) => void;
};

function priorityClass(priority: InboxItem["priority"]) {
  if (priority === "high") return "bg-rose-100 text-rose-800";
  if (priority === "medium") return "bg-amber-100 text-amber-800";
  return "bg-stone-200 text-stone-700";
}

function kindLabel(kind: InboxItem["kind"]) {
  if (kind === "ticket") return "Поддержка";
  if (kind === "followup") return "Follow-up";
  if (kind === "payment") return "Оплата";
  return "Возврат";
}

function isItemPending(
  item: InboxItem,
  pendingNapominkaId: string | null,
  pendingStatusOrderId: string | null,
  pendingObrashenieId: string | null,
) {
  if (item.kind === "followup") return pendingNapominkaId === item.id;
  if (item.kind === "ticket") return pendingObrashenieId === item.id;
  if (item.kind === "payment") return pendingStatusOrderId === item.id;
  return false;
}

export function InboxSection({
  snapshot,
  pendingNapominkaId,
  pendingStatusOrderId,
  pendingObrashenieId,
  onRunAction,
  onOpenSource,
}: InboxSectionProps) {
  return (
    <div className="grid gap-4 2xl:grid-cols-[0.92fr_1.08fr]">
      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Рабочая очередь</p>
          <h2 className="mt-2 text-xl font-semibold">Единый inbox магазина</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Здесь собираются обращения клиентов, просроченные follow-up, ожидание оплаты и
            возвраты. Это центр быстрых действий без переключения между разделами.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { label: "Всего задач", value: snapshot.total, hint: "Вся активная очередь." },
              { label: "Высокий приоритет", value: snapshot.high, hint: "Нужно брать первым." },
              { label: "Просроченные follow-up", value: snapshot.overdue, hint: "Риск потери клиента." },
              { label: "Открытые тикеты", value: snapshot.tickets, hint: "Вопросы клиентов в поддержке." },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
              >
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-semibold">{card.value}</p>
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{card.hint}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Как читать очередь</p>
          <div className="mt-4 grid gap-3">
            {[
              "Красный приоритет: срочные клиентские риски, возвраты и высокорисковые оплаты.",
              "Желтый приоритет: активная работа, которую лучше закрыть в течение дня.",
              "Каждая карточка содержит одно главное действие, чтобы команда не тратила время на навигацию.",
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

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <p className="text-sm text-[var(--muted)]">Список задач</p>
        <div className="mt-4 space-y-4">
          {snapshot.items.length > 0 ? (
            snapshot.items.map((item) => {
              const pending = isItemPending(
                item,
                pendingNapominkaId,
                pendingStatusOrderId,
                pendingObrashenieId,
              );

              return (
                <div
                  key={`${item.kind}-${item.id}`}
                  className="rounded-2xl border border-[var(--line)] bg-white/80 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                          {kindLabel(item.kind)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityClass(
                            item.priority,
                          )}`}
                        >
                          {item.priority === "high"
                            ? "Срочно"
                            : item.priority === "medium"
                              ? "В работе"
                              : "Планово"}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.subtitle}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
                        <span>Статус: {item.statusLabel}</span>
                        {item.customer ? <span>Клиент: {item.customer}</span> : null}
                        {item.orderId ? <span>Заказ: {item.orderId}</span> : null}
                        {item.amount ? <span>Сумма: {formatAmount(item.amount)}</span> : null}
                        {item.createdAt ? <span>Дата: {formatDateTime(item.createdAt)}</span> : null}
                      </div>
                      {item.note ? (
                        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.note}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        className="bubble-button rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
                        type="button"
                        onClick={() => onOpenSource(item)}
                      >
                        Открыть источник
                      </button>
                      {item.actionLabel && item.actionKind ? (
                        <button
                          className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                          type="button"
                          onClick={() => onRunAction(item)}
                          disabled={pending}
                        >
                          {pending ? "Обрабатываем..." : item.actionLabel}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/65 p-4 text-sm text-[var(--muted)]">
              Активных задач пока нет. Это хороший момент: очередь чистая.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
