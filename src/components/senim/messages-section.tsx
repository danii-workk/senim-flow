"use client";

import { useMemo, useState } from "react";
import {
  InboxIntakeFormState,
  InboxThread,
  InboxThreadStatus,
  UserRole,
  channelOptions,
  formatDateTime,
} from "@/lib/senim-data";
import {
  buildQuickReplyTemplates,
  buildRoutingInsight,
} from "@/lib/inbox-routing";
import { canManageIntegrations, getVisibleInboxRoles, roleLabel } from "@/lib/senim-access";

type MessagesSectionProps = {
  threads: InboxThread[];
  currentRole: UserRole;
  pendingThreadId: string | null;
  intakeForm: InboxIntakeFormState;
  isSubmittingIntake: boolean;
  onSendReply: (threadId: string, body: string) => void;
  onUpdateThread: (
    threadId: string,
    payload: { status?: string; assignedRole?: string; markRead?: boolean },
  ) => void;
  onIntakeFormChange: <K extends keyof InboxIntakeFormState>(
    key: K,
    value: InboxIntakeFormState[K],
  ) => void;
  onSubmitIntake: () => void;
};

const statusOptions: Array<{ value: InboxThreadStatus; label: string }> = [
  { value: "OPEN", label: "Открыт" },
  { value: "WAITING_CLIENT", label: "Ждет клиента" },
  { value: "CLOSED", label: "Закрыт" },
];

function statusLabel(status: InboxThreadStatus) {
  return statusOptions.find((item) => item.value === status)?.label ?? status;
}

function IntakeCard(props: {
  intakeForm: InboxIntakeFormState;
  visibleRoles: UserRole[];
  isSubmittingIntake: boolean;
  onIntakeFormChange: <K extends keyof InboxIntakeFormState>(
    key: K,
    value: InboxIntakeFormState[K],
  ) => void;
  onSubmitIntake: () => void;
}) {
  const { intakeForm, visibleRoles, isSubmittingIntake, onIntakeFormChange, onSubmitIntake } =
    props;

  return (
    <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/70 p-4">
      <p className="text-sm font-semibold">Тестовый intake</p>
      <p className="mt-1 text-xs text-[var(--muted)]">
        Быстрая симуляция входящего сообщения без Postman. Так удобно проверять webhook-ready inbox
        до подключения реальных Meta-каналов.
      </p>

      <div className="mt-4 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            value={intakeForm.channel}
            onChange={(event) =>
              onIntakeFormChange("channel", event.target.value as InboxIntakeFormState["channel"])
            }
            disabled={isSubmittingIntake}
          >
            {channelOptions.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>

          <select
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            value={intakeForm.assignedRole}
            onChange={(event) =>
              onIntakeFormChange(
                "assignedRole",
                event.target.value as InboxIntakeFormState["assignedRole"],
              )
            }
            disabled={isSubmittingIntake}
          >
            {visibleRoles.map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            placeholder="Имя клиента"
            value={intakeForm.customerName}
            onChange={(event) => onIntakeFormChange("customerName", event.target.value)}
            disabled={isSubmittingIntake}
          />
          <input
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            placeholder="+7 777 000 00 00"
            value={intakeForm.customerPhone}
            onChange={(event) => onIntakeFormChange("customerPhone", event.target.value)}
            disabled={isSubmittingIntake}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            placeholder="SF-1042"
            value={intakeForm.orderId}
            onChange={(event) => onIntakeFormChange("orderId", event.target.value)}
            disabled={isSubmittingIntake}
          />
          <input
            className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
            placeholder="manual_intake"
            value={intakeForm.source}
            onChange={(event) => onIntakeFormChange("source", event.target.value)}
            disabled={isSubmittingIntake}
          />
        </div>

        <textarea
          className="min-h-[100px] rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
          placeholder="Текст входящего сообщения клиента"
          value={intakeForm.message}
          onChange={(event) => onIntakeFormChange("message", event.target.value)}
          disabled={isSubmittingIntake}
        />

        <button
          className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
          type="button"
          onClick={onSubmitIntake}
          disabled={isSubmittingIntake}
        >
          {isSubmittingIntake ? "Принимаем..." : "Сымитировать входящее сообщение"}
        </button>
      </div>
    </div>
  );
}

export function MessagesSection({
  threads,
  currentRole,
  pendingThreadId,
  intakeForm,
  isSubmittingIntake,
  onSendReply,
  onUpdateThread,
  onIntakeFormChange,
  onSubmitIntake,
}: MessagesSectionProps) {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(threads[0]?.id ?? null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const resolvedSelectedThreadId = threads.some((thread) => thread.id === selectedThreadId)
    ? selectedThreadId
    : (threads[0]?.id ?? null);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === resolvedSelectedThreadId) ?? null,
    [resolvedSelectedThreadId, threads],
  );

  const visibleRoles = useMemo(() => getVisibleInboxRoles(currentRole), [currentRole]);
  const canRunIntake = canManageIntegrations(currentRole);
  const activeThreadInsight = useMemo(() => {
    if (!activeThread) return null;
    return buildRoutingInsight({
      preview: activeThread.preview,
      channel: activeThread.channel,
      status: activeThread.status,
    });
  }, [activeThread]);
  const quickReplies = useMemo(() => {
    if (!activeThread) return [];
    return buildQuickReplyTemplates({
      channel: activeThread.channel,
      status: activeThread.status,
      preview: activeThread.preview,
    });
  }, [activeThread]);

  if (threads.length === 0) {
    return (
      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Inbox-ы</p>
          <h2 className="mt-2 text-xl font-semibold">Пока нет активных диалогов</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Как только магазин начнет принимать сообщения из Instagram, WhatsApp или Kaspi,
            здесь появится отдельная лента рабочих диалогов команды.
          </p>
        </div>

        {canRunIntake ? (
          <IntakeCard
            intakeForm={intakeForm}
            visibleRoles={visibleRoles}
            isSubmittingIntake={isSubmittingIntake}
            onIntakeFormChange={onIntakeFormChange}
            onSubmitIntake={onSubmitIntake}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-4 2xl:grid-cols-[380px_minmax(0,1fr)]">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-[var(--muted)]">Inbox-ы команды</p>
            <h2 className="text-xl font-semibold">Диалоги по каналам</h2>
          </div>
          <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
            {threads.length} диалогов
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {threads.map((thread) => (
            <button
              key={thread.id}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                activeThread?.id === thread.id
                  ? "border-teal-500 bg-teal-50/80"
                  : "border-[var(--line)] bg-white/80 hover:border-[var(--line-strong)]"
              }`}
              type="button"
              onClick={() => setSelectedThreadId(thread.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{thread.subject}</p>
                    {thread.unreadCount > 0 ? (
                      <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-semibold text-rose-800">
                        {thread.unreadCount} new
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {thread.channel} · {thread.customer || "Без клиента"} · {roleLabel(thread.assignedRole)}
                  </p>
                </div>
                <span className="rounded-full bg-stone-200 px-2.5 py-1 text-[10px] font-semibold text-stone-700">
                  {statusLabel(thread.status)}
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                {thread.preview}
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">{formatDateTime(thread.lastMessageAt)}</p>
            </button>
          ))}
        </div>

        {canRunIntake ? (
          <div className="mt-5">
            <IntakeCard
              intakeForm={intakeForm}
              visibleRoles={visibleRoles}
              isSubmittingIntake={isSubmittingIntake}
              onIntakeFormChange={onIntakeFormChange}
              onSubmitIntake={onSubmitIntake}
            />
          </div>
        ) : null}
      </div>

      {activeThread ? (
        <div className="grid gap-4">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Активный диалог</p>
                <h3 className="text-xl font-semibold">{activeThread.subject}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {activeThread.channel} · {activeThread.customer || "Без клиента"} ·{" "}
                  {activeThread.order ? `Заказ ${activeThread.order}` : "Без заказа"}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  value={activeThread.status}
                  onChange={(event) =>
                    onUpdateThread(activeThread.id, { status: event.target.value })
                  }
                  disabled={pendingThreadId === activeThread.id}
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>

                <select
                  className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  value={activeThread.assignedRole}
                  onChange={(event) =>
                    onUpdateThread(activeThread.id, { assignedRole: event.target.value })
                  }
                  disabled={pendingThreadId === activeThread.id}
                >
                  {visibleRoles.map((role) => (
                    <option key={role} value={role}>
                      {roleLabel(role)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
                Источник: {activeThread.source}
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Приоритет: {activeThread.priority}
              </span>
              <button
                className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold"
                type="button"
                onClick={() => onUpdateThread(activeThread.id, { markRead: true })}
                disabled={pendingThreadId === activeThread.id}
              >
                Сбросить unread
              </button>
            </div>

            {activeThreadInsight ? (
              <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-semibold text-fuchsia-800">
                    Интент: {activeThreadInsight.intentLabel}
                  </span>
                  <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                    Роль: {roleLabel(activeThreadInsight.assignedRole)}
                  </span>
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
                    Routing: {activeThreadInsight.priority}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {activeThreadInsight.note}
                </p>
              </div>
            ) : null}
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <p className="text-sm text-[var(--muted)]">Лента сообщений</p>
            <div className="mt-4 space-y-3">
              {activeThread.messages.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-2xl border px-4 py-3 ${
                    message.authorType === "CLIENT"
                      ? "border-stone-200 bg-stone-50"
                      : message.authorType === "SYSTEM"
                        ? "border-sky-200 bg-sky-50"
                        : "border-emerald-200 bg-emerald-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">
                      {message.authorName ||
                        (message.authorType === "CLIENT" ? "Клиент" : "Команда")}
                    </p>
                    <span className="text-xs text-[var(--muted)]">
                      {formatDateTime(message.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">{message.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
            <p className="text-sm text-[var(--muted)]">Ответ команды</p>
            {quickReplies.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {quickReplies.map((template) => (
                  <button
                    key={template.id}
                    className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                    type="button"
                    onClick={() =>
                      setReplyDrafts((current) => ({
                        ...current,
                        [activeThread.id]: template.text,
                      }))
                    }
                  >
                    {template.label}
                  </button>
                ))}
              </div>
            ) : null}
            <textarea
              className="mt-4 min-h-[120px] w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500"
              placeholder="Напишите ответ клиенту или внутреннее пояснение по диалогу."
              value={replyDrafts[activeThread.id] ?? ""}
              onChange={(event) =>
                setReplyDrafts((current) => ({ ...current, [activeThread.id]: event.target.value }))
              }
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                type="button"
                onClick={() => {
                  const currentDraft = replyDrafts[activeThread.id] ?? "";
                  onSendReply(activeThread.id, currentDraft);
                  setReplyDrafts((current) => ({ ...current, [activeThread.id]: "" }));
                }}
                disabled={pendingThreadId === activeThread.id}
              >
                {pendingThreadId === activeThread.id ? "Отправляем..." : "Отправить ответ"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
