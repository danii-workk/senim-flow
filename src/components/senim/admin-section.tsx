"use client";

import { useMemo, useState } from "react";
import {
  AdminFiltersState,
  Obrashenie,
  TicketPriority,
  TicketStatus,
  formatDateTime,
  ticketPriorityOptions,
  ticketStatusOptions,
} from "@/lib/senim-data";

type AdminSectionProps = {
  obrasheniya: Obrashenie[];
  filters: AdminFiltersState;
  pendingObrashenieId: string | null;
  onFocusTicket: (ticketId: string) => void;
  onFilterChange: <K extends keyof AdminFiltersState>(
    key: K,
    value: AdminFiltersState[K],
  ) => void;
  onSaveObrashenie: (
    id: string,
    status: TicketStatus,
    priority: TicketPriority,
    internalNote: string,
    replyMessage: string,
  ) => void;
};

type DraftMap = Record<
  string,
  {
    status: TicketStatus;
    priority: TicketPriority;
    internalNote: string;
    replyMessage: string;
  }
>;

function authorLabel(authorType: "admin" | "client" | "system") {
  if (authorType === "client") return "Клиент";
  if (authorType === "system") return "Система";
  return "Администратор";
}

function authorTone(authorType: "admin" | "client" | "system") {
  if (authorType === "client") return "bg-stone-100 text-stone-800";
  if (authorType === "system") return "bg-sky-100 text-sky-800";
  return "bg-emerald-100 text-emerald-800";
}

export function AdminSection({
  obrasheniya,
  filters,
  pendingObrashenieId,
  onFocusTicket,
  onFilterChange,
  onSaveObrashenie,
}: AdminSectionProps) {
  const [drafts, setDrafts] = useState<DraftMap>({});

  const resolvedDrafts = useMemo(
    () =>
      Object.fromEntries(
        obrasheniya.map((obrashenie) => [
          obrashenie.id,
          {
            status: drafts[obrashenie.id]?.status ?? obrashenie.status,
            priority: drafts[obrashenie.id]?.priority ?? obrashenie.priority,
            internalNote: drafts[obrashenie.id]?.internalNote ?? obrashenie.internalNote,
            replyMessage: drafts[obrashenie.id]?.replyMessage ?? "",
          },
        ]),
      ) as DraftMap,
    [drafts, obrasheniya],
  );

  const filtered = obrasheniya.filter((obrashenie) => {
    const sovpadaetStatus =
      filters.status === "Все" || obrashenie.status === filters.status;
    const sovpadaetPriority =
      filters.priority === "Все" || obrashenie.priority === filters.priority;
    const haystack = [
      obrashenie.publicId,
      obrashenie.subject,
      obrashenie.message,
      obrashenie.contactName,
      obrashenie.contactPhone,
      obrashenie.order,
      obrashenie.customer,
      obrashenie.internalNote,
      ...obrashenie.replies.map((reply) => reply.message),
    ]
      .join(" ")
      .toLowerCase();

    const sovpadaetQuery =
      !filters.query || haystack.includes(filters.query.toLowerCase());

    return sovpadaetStatus && sovpadaetPriority && sovpadaetQuery;
  });

  const openCount = obrasheniya.filter((item) => item.status !== "Решено").length;

  const statCards = useMemo(
    () => [
      {
        label: "Активные",
        value: openCount,
        hint: "Обращения, которые еще не дошли до финального решения.",
      },
      {
        label: "Высокий приоритет",
        value: obrasheniya.filter((item) => item.priority === "Высокий").length,
        hint: "Их лучше разбирать первыми, пока клиент не ушел в эскалацию.",
      },
      {
        label: "Ждут клиента",
        value: obrasheniya.filter((item) => item.status === "Ждет клиента").length,
        hint: "Можно быстро посмотреть, кому уже нужен follow-up.",
      },
      {
        label: "С ответом",
        value: obrasheniya.filter((item) => item.replies.length > 0).length,
        hint: "Тикеты, где у команды уже есть история коммуникации.",
      },
    ],
    [obrasheniya, openCount],
  );

  function updateDraft(
    id: string,
    key: "status" | "priority" | "internalNote" | "replyMessage",
    value: string,
  ) {
    setDrafts((tek) => ({
      ...tek,
      [id]: {
        ...(tek[id] ?? {
          status: "Новое",
          priority: "Средний",
          internalNote: "",
          replyMessage: "",
        }),
        [key]: value,
      },
    }));
  }

  function handleSave(obrashenie: Obrashenie) {
    const draft = resolvedDrafts[obrashenie.id];
    if (!draft) return;

    onSaveObrashenie(
      obrashenie.id,
      draft.status,
      draft.priority,
      draft.internalNote,
      draft.replyMessage,
    );

    setDrafts((tek) => ({
      ...tek,
      [obrashenie.id]: {
        ...draft,
        replyMessage: "",
      },
    }));
  }

  return (
    <div className="grid gap-4 2xl:grid-cols-[0.95fr_1.05fr]">
      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Admin desk</p>
              <h2 className="text-xl font-semibold">Поддержка и разбор проблем</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {openCount} активных
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {statCards.map((card) => (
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

          <div className="mt-4 grid gap-3">
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Поиск по теме, клиенту, заказу или тексту ответа"
              value={filters.query}
              onChange={(event) => onFilterChange("query", event.target.value)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={filters.status}
                onChange={(event) =>
                  onFilterChange("status", event.target.value as AdminFiltersState["status"])
                }
              >
                <option value="Все">Все статусы</option>
                {ticketStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={filters.priority}
                onChange={(event) =>
                  onFilterChange("priority", event.target.value as AdminFiltersState["priority"])
                }
              >
                <option value="Все">Все приоритеты</option>
                {ticketPriorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Что уже есть</p>
          <div className="mt-4 grid gap-3">
            {[
              "Клиентский портал уже создает реальные обращения без входа в личный кабинет.",
              "Тикет связан с заказом и клиентом, если человек пришел из проверки заказа.",
              "Теперь у администратора есть история ответов внутри каждого обращения, а не только статус и заметка.",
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
        <p className="text-sm text-[var(--muted)]">Лента обращений</p>
        <div className="mt-4 space-y-4">
          {filtered.length > 0 ? (
            filtered.map((obrashenie) => {
              const draft = resolvedDrafts[obrashenie.id] ?? {
                status: obrashenie.status,
                priority: obrashenie.priority,
                internalNote: obrashenie.internalNote,
                replyMessage: "",
              };

              return (
                <div
                  key={obrashenie.id}
                  className="rounded-2xl border border-[var(--line)] bg-white/80 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">
                          {obrashenie.publicId} · {obrashenie.subject}
                        </p>
                        <span className="rounded-full bg-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                          {obrashenie.status}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          {obrashenie.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {formatDateTime(obrashenie.createdAt)} · {obrashenie.contactName}
                        {obrashenie.contactPhone ? ` · ${obrashenie.contactPhone}` : ""}
                        {obrashenie.contactEmail ? ` · ${obrashenie.contactEmail}` : ""}
                      </p>
                      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                        {obrashenie.message}
                      </p>
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        {obrashenie.order ? `Заказ: ${obrashenie.order}` : "Без заказа"}
                        {obrashenie.customer ? ` · Клиент: ${obrashenie.customer}` : ""}
                        {obrashenie.source ? ` · Источник: ${obrashenie.source}` : ""}
                      </p>
                    </div>
                  </div>

                  {obrashenie.replies.length > 0 ? (
                    <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/70 p-4">
                      <p className="text-sm font-semibold">История ответов</p>
                      <div className="mt-3 space-y-3">
                        {obrashenie.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${authorTone(
                                  reply.authorType,
                                )}`}
                              >
                                {authorLabel(reply.authorType)}
                              </span>
                              <span className="text-xs text-[var(--muted)]">
                                {formatDateTime(reply.createdAt)}
                              </span>
                            </div>
                            <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">
                              {reply.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <select
                      className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                      value={draft.status}
                      onChange={(event) =>
                        updateDraft(obrashenie.id, "status", event.target.value as TicketStatus)
                      }
                    >
                      {ticketStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <select
                      className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                      value={draft.priority}
                      onChange={(event) =>
                        updateDraft(
                          obrashenie.id,
                          "priority",
                          event.target.value as TicketPriority,
                        )
                      }
                    >
                      {ticketPriorityOptions.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    className="mt-3 min-h-[92px] w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                    placeholder="Внутренняя заметка для команды"
                    value={draft.internalNote}
                    onChange={(event) =>
                      updateDraft(obrashenie.id, "internalNote", event.target.value)
                    }
                  />

                  <textarea
                    className="mt-3 min-h-[88px] w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                    placeholder="Быстрый ответ клиенту или команде"
                    value={draft.replyMessage}
                    onChange={(event) =>
                      updateDraft(obrashenie.id, "replyMessage", event.target.value)
                    }
                  />

                  <button
                    className="bubble-button mt-3 mr-2 rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
                    type="button"
                    onClick={() => onFocusTicket(obrashenie.id)}
                  >
                    Р¤РѕРєСѓСЃ
                  </button>
                  <button
                    className="bubble-button mt-3 rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                    type="button"
                    onClick={() => handleSave(obrashenie)}
                    disabled={pendingObrashenieId === obrashenie.id}
                  >
                    {pendingObrashenieId === obrashenie.id
                      ? "Сохраняем..."
                      : "Сохранить изменения"}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/65 p-4 text-sm text-[var(--muted)]">
              По текущим фильтрам обращений не найдено.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
