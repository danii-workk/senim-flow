"use client";

import { useMemo, useState } from "react";
import {
  AuditLogEntry,
  AuditLogScope,
  formatDateTime,
} from "@/lib/senim-data";

type ActivitySectionProps = {
  auditLogs: AuditLogEntry[];
  isRefreshingActivity: boolean;
  onRefreshActivity: () => void;
  onOpenLog: (log: AuditLogEntry) => void;
};

const scopeLabels: Record<AuditLogScope, string> = {
  orders: "Заказы",
  customers: "Клиенты",
  team: "Команда",
  support: "Support",
  inbox: "Inbox",
  settings: "Настройки",
  followups: "Follow-up",
  touchpoints: "Касания",
  integrations: "Интеграции",
};

const actionLabels: Record<AuditLogEntry["action"], string> = {
  created: "Создание",
  updated: "Обновление",
  deleted: "Удаление",
  replied: "Ответ",
  changed_status: "Смена статуса",
  enabled: "Включение",
  disabled: "Отключение",
  completed: "Завершение",
  intake: "Входящий поток",
};

const scopeOptions: Array<{ value: AuditLogScope | "all"; label: string }> = [
  { value: "all", label: "Все области" },
  { value: "orders", label: "Заказы" },
  { value: "customers", label: "Клиенты" },
  { value: "team", label: "Команда" },
  { value: "support", label: "Support" },
  { value: "inbox", label: "Inbox" },
  { value: "settings", label: "Настройки" },
  { value: "followups", label: "Follow-up" },
  { value: "touchpoints", label: "Касания" },
  { value: "integrations", label: "Интеграции" },
];

const actionOptions: Array<{ value: AuditLogEntry["action"] | "all"; label: string }> = [
  { value: "all", label: "Все действия" },
  { value: "created", label: "Создание" },
  { value: "updated", label: "Обновление" },
  { value: "deleted", label: "Удаление" },
  { value: "replied", label: "Ответ" },
  { value: "changed_status", label: "Смена статуса" },
  { value: "enabled", label: "Включение" },
  { value: "disabled", label: "Отключение" },
  { value: "completed", label: "Завершение" },
  { value: "intake", label: "Входящий поток" },
];

function toneClass(action: AuditLogEntry["action"]) {
  if (action === "deleted") return "border-rose-200 bg-rose-50 text-rose-700";
  if (action === "created" || action === "enabled" || action === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (action === "replied" || action === "intake") {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }

  return "border-[var(--line)] bg-[var(--background-elevated)] text-[var(--foreground-muted)]";
}

export function ActivitySection(props: ActivitySectionProps) {
  const { auditLogs, isRefreshingActivity, onRefreshActivity, onOpenLog } = props;
  const [query, setQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<AuditLogScope | "all">("all");
  const [actionFilter, setActionFilter] = useState<AuditLogEntry["action"] | "all">("all");
  const [visibleCount, setVisibleCount] = useState(12);

  const uniqueActors = new Set(auditLogs.map((log) => log.actorName)).size;
  const customerActions = auditLogs.filter((log) => log.scope === "customers").length;
  const inboxActions = auditLogs.filter((log) => log.scope === "inbox").length;
  const supportActions = auditLogs.filter((log) => log.scope === "support").length;
  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesScope = scopeFilter === "all" || log.scope === scopeFilter;
      const matchesAction = actionFilter === "all" || log.action === actionFilter;
      const haystack = [log.summary, log.actorName, log.entityLabel, log.entityType]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesQuery = !query.trim() || haystack.includes(query.trim().toLowerCase());

      return matchesScope && matchesAction && matchesQuery;
    });
  }, [actionFilter, auditLogs, query, scopeFilter]);

  const latest = filteredLogs.slice(0, visibleCount);

  function sbrositFiltry() {
    setQuery("");
    setScopeFilter("all");
    setActionFilter("all");
    setVisibleCount(12);
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "senim-flow-activity.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const header = [
      "createdAt",
      "scope",
      "action",
      "actorName",
      "actorRole",
      "entityType",
      "entityLabel",
      "summary",
    ];
    const rows = filteredLogs.map((log) =>
      [
        log.createdAt,
        log.scope,
        log.action,
        log.actorName,
        log.actorRole ?? "",
        log.entityType,
        log.entityLabel ?? "",
        log.summary,
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(","),
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "senim-flow-activity.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function actionLabel(log: AuditLogEntry) {
    if (log.scope === "orders") return "Открыть заказ";
    if (log.scope === "customers" || log.scope === "touchpoints") return "Открыть клиента";
    if (log.scope === "support") return "Открыть тикет";
    if (log.scope === "inbox") return "Открыть inbox";
    if (log.scope === "team") return "Открыть команду";
    if (log.scope === "integrations" || log.scope === "followups") return "Открыть раздел";
    if (log.scope === "settings") return "Открыть обзор";
    return "Открыть";
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <article className="rounded-3xl border border-[var(--line)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--foreground-subtle)]">
            Событий в ленте
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">{auditLogs.length}</p>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Последние системные действия команды и сервиса.
          </p>
        </article>

        <article className="rounded-3xl border border-[var(--line)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--foreground-subtle)]">
            Активные роли
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">{uniqueActors}</p>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Сколько разных участников уже оставили след в системе.
          </p>
        </article>

        <article className="rounded-3xl border border-[var(--line)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--foreground-subtle)]">
            Клиенты и support
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">
            {customerActions + supportActions}
          </p>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Изменения по клиентской базе и разбору обращений.
          </p>
        </article>

        <article className="rounded-3xl border border-[var(--line)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--foreground-subtle)]">
            Inbox-сигналы
          </p>
          <p className="mt-3 text-3xl font-semibold text-[var(--foreground)]">{inboxActions}</p>
          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
            Входящие и ответы по диалогам, которые двигают продажи.
          </p>
        </article>
      </div>

      <article className="rounded-[32px] border border-[var(--line)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--foreground-subtle)]">
              Activity feed
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
              История действий по магазину
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--foreground-muted)]">
              Здесь видно не только что происходит в интерфейсе, но и какие серверные операции уже
              реально прошли через систему.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className="bubble-button rounded-full border border-[var(--line)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)]"
              type="button"
              onClick={sbrositFiltry}
            >
              Сбросить фильтры
            </button>
            <button
              className="bubble-button rounded-full border border-[var(--line)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)]"
              type="button"
              onClick={onRefreshActivity}
              disabled={isRefreshingActivity}
            >
              {isRefreshingActivity ? "Обновляем..." : "Обновить ленту"}
            </button>
            <button
              className="bubble-button rounded-full border border-[var(--line)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)]"
              type="button"
              onClick={exportJson}
            >
              Export JSON
            </button>
            <button
              className="bubble-button rounded-full border border-[var(--line)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)]"
              type="button"
              onClick={exportCsv}
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--foreground-subtle)]">
              Поиск
            </span>
            <input
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--brand)]"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Клиент, actor, summary..."
            />
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--foreground-subtle)]">
              Область
            </span>
            <select
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--brand)]"
              value={scopeFilter}
              onChange={(event) => setScopeFilter(event.target.value as AuditLogScope | "all")}
            >
              {scopeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--foreground-subtle)]">
              Действие
            </span>
            <select
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--brand)]"
              value={actionFilter}
              onChange={(event) =>
                setActionFilter(event.target.value as AuditLogEntry["action"] | "all")
              }
            >
              {actionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--foreground-subtle)]">
              Показать
            </span>
            <select
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--brand)]"
              value={String(visibleCount)}
              onChange={(event) => setVisibleCount(Number(event.target.value))}
            >
              <option value="12">12 записей</option>
              <option value="24">24 записи</option>
              <option value="50">50 записей</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--foreground-muted)]">
          <p>
            Показано <span className="font-semibold text-[var(--foreground)]">{latest.length}</span>{" "}
            из{" "}
            <span className="font-semibold text-[var(--foreground)]">{filteredLogs.length}</span>{" "}
            подходящих событий.
          </p>
          <p>Лента обновляется вручную и фоновым опросом.</p>
        </div>

        <div className="mt-6 space-y-3">
          {latest.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--line)] bg-[var(--background)] px-5 py-6 text-sm text-[var(--foreground-muted)]">
              По текущим фильтрам событий не найдено. Попробуй очистить поиск или выбрать более
              широкую область.
            </div>
          ) : (
            latest.map((log) => (
              <article
                key={log.id}
                className="rounded-3xl border border-[var(--line)] bg-[var(--background)] px-5 py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${toneClass(log.action)}`}
                      >
                        {actionLabels[log.action]}
                      </span>
                      <span className="rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                        {scopeLabels[log.scope]}
                      </span>
                      {log.actorRole ? (
                        <span className="rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
                          {log.actorRole}
                        </span>
                      ) : null}
                    </div>

                    <div>
                      <p className="text-base font-semibold text-[var(--foreground)]">
                        {log.summary}
                      </p>
                      <p className="mt-1 text-sm text-[var(--foreground-muted)]">
                        {log.actorName}
                        {log.entityLabel ? ` • ${log.entityLabel}` : ""}
                      </p>
                    </div>
                    <button
                      className="bubble-button mt-2 rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                      type="button"
                      onClick={() => onOpenLog(log)}
                    >
                      {actionLabel(log)}
                    </button>
                  </div>

                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--foreground-subtle)]">
                    {formatDateTime(log.createdAt)}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </article>
    </section>
  );
}
