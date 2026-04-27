"use client";

import { useMemo, useState } from "react";
import {
  Obrashenie,
  Order,
  OrderStatus,
  TicketPriority,
  formatDateTime,
  ticketPriorityOptions,
} from "@/lib/senim-data";

type LookupResult = {
  order: Order;
  customer: { name: string; city: string };
  store: { name: string };
};

type TicketLookupResult = {
  store: { name: string };
  obrashenie: Obrashenie;
};

type LookupForm = {
  orderId: string;
  phone: string;
};

type RequestLookupForm = {
  requestId: string;
  phone: string;
};

type TicketForm = {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  subject: string;
  message: string;
  priority: TicketPriority;
};

const nachLookup: LookupForm = {
  orderId: "",
  phone: "",
};

const nachRequestLookup: RequestLookupForm = {
  requestId: "",
  phone: "",
};

const nachTicket: TicketForm = {
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  subject: "",
  message: "",
  priority: "Средний",
};

const statusFlow: Array<{
  status: Exclude<OrderStatus, "Возврат">;
  title: string;
  hint: string;
}> = [
  {
    status: "Новый",
    title: "Заказ получен",
    hint: "Магазин принял заявку и готовит следующий шаг.",
  },
  {
    status: "Ожидает оплату",
    title: "Ждем оплату",
    hint: "Заказ подтвержден, но оплата еще не закрыта.",
  },
  {
    status: "Оплачен",
    title: "Оплата подтверждена",
    hint: "Магазин увидел оплату и собирает отправку.",
  },
  {
    status: "В доставке",
    title: "Заказ в пути",
    hint: "Посылка уже передана в доставку или курьеру.",
  },
  {
    status: "Завершен",
    title: "Заказ завершен",
    hint: "Заказ успешно доставлен и закрыт.",
  },
];

function getStatusIndex(status: OrderStatus) {
  if (status === "Возврат") return 1;
  return Math.max(0, statusFlow.findIndex((step) => step.status === status));
}

function getReplyLabel(authorType: "admin" | "client" | "system") {
  if (authorType === "client") return "Клиент";
  if (authorType === "system") return "Система";
  return "Поддержка";
}

function getReplyTone(authorType: "admin" | "client" | "system") {
  if (authorType === "client") return "bg-stone-100 text-stone-800";
  if (authorType === "system") return "bg-sky-100 text-sky-800";
  return "bg-emerald-100 text-emerald-800";
}

export function ClientPortal() {
  const [lookupForm, setLookupForm] = useState<LookupForm>(nachLookup);
  const [requestLookupForm, setRequestLookupForm] =
    useState<RequestLookupForm>(nachRequestLookup);
  const [ticketForm, setTicketForm] = useState<TicketForm>(nachTicket);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [requestLookupResult, setRequestLookupResult] =
    useState<TicketLookupResult | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [requestLookupError, setRequestLookupError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [requestLookupLoading, setRequestLookupLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");
  const [ticketSuccess, setTicketSuccess] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);

  const summary = useMemo(() => {
    if (!lookupResult) return null;
    return [
      { label: "Заказ", value: lookupResult.order.id },
      { label: "Статус", value: lookupResult.order.status },
      { label: "Канал", value: lookupResult.order.channel },
      { label: "Товар", value: lookupResult.order.item },
    ];
  }, [lookupResult]);

  const statusTimeline = useMemo(() => {
    if (!lookupResult || lookupResult.order.status === "Возврат") return [];
    const currentIndex = getStatusIndex(lookupResult.order.status);

    return statusFlow.map((step, index) => ({
      ...step,
      state:
        index < currentIndex
          ? "done"
          : index === currentIndex
            ? "current"
            : "future",
    }));
  }, [lookupResult]);

  async function handleLookup() {
    setLookupLoading(true);
    setLookupError("");
    setTicketSuccess("");

    try {
      const response = await fetch("/api/client/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lookupForm),
      });
      const data = (await response.json().catch(() => ({}))) as
        | LookupResult
        | { error?: string };

      if (!response.ok || !("order" in data)) {
        const errorMessage = "error" in data ? data.error : undefined;
        throw new Error(errorMessage || "Не удалось найти заказ.");
      }

      setLookupResult(data);
      setTicketForm((tek) => ({
        ...tek,
        contactName: tek.contactName || data.customer.name,
        contactPhone: tek.contactPhone || lookupForm.phone,
        subject: tek.subject || `Вопрос по заказу ${data.order.id}`,
      }));
    } catch (error) {
      setLookupResult(null);
      setLookupError(error instanceof Error ? error.message : "Не удалось найти заказ.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleLookupRequest() {
    setRequestLookupLoading(true);
    setRequestLookupError("");

    try {
      const response = await fetch("/api/client/ticket-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestLookupForm),
      });
      const data = (await response.json().catch(() => ({}))) as
        | TicketLookupResult
        | { error?: string };

      if (!response.ok || !("obrashenie" in data)) {
        const errorMessage = "error" in data ? data.error : undefined;
        throw new Error(errorMessage || "Не удалось найти обращение.");
      }

      setRequestLookupResult(data);
    } catch (error) {
      setRequestLookupResult(null);
      setRequestLookupError(
        error instanceof Error ? error.message : "Не удалось найти обращение.",
      );
    } finally {
      setRequestLookupLoading(false);
    }
  }

  async function handleSendTicket() {
    setTicketLoading(true);
    setTicketError("");
    setTicketSuccess("");

    try {
      const response = await fetch("/api/client/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: lookupResult?.order.id,
          ...ticketForm,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as
        | { obrashenie?: { publicId: string } }
        | { error?: string };

      if (!response.ok || !("obrashenie" in data) || !data.obrashenie) {
        const errorMessage = "error" in data ? data.error : undefined;
        throw new Error(errorMessage || "Не удалось отправить обращение.");
      }

      setTicketSuccess(`Обращение ${data.obrashenie.publicId} отправлено. Мы свяжемся с вами.`);
      setRequestLookupForm((tek) => ({
        ...tek,
        requestId: data.obrashenie?.publicId ?? tek.requestId,
        phone: ticketForm.contactPhone || lookupForm.phone,
      }));
      setTicketForm((tek) => ({ ...tek, message: "" }));
    } catch (error) {
      setTicketError(
        error instanceof Error ? error.message : "Не удалось отправить обращение.",
      );
    } finally {
      setTicketLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-6 md:px-6">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] md:p-8">
          <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 md:text-sm">
            Клиентский режим
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
            Проверьте заказ и быстро свяжитесь с магазином.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
            Здесь клиент может проверить заказ, увидеть комментарий магазина, отправить
            обращение в поддержку и позже посмотреть статус этого обращения по номеру.
          </p>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {[
              "Проверка заказа по номеру и телефону.",
              "Создание обращения в поддержку без входа в кабинет.",
              "Проверка статуса обращения по номеру запроса.",
              "Прямая связка с заказом и очередью поддержки в Senim Flow.",
            ].map((point) => (
              <div
                key={point}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm font-medium"
              >
                {point}
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6">
          <div className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] md:p-8">
            <p className="text-sm text-[var(--muted)]">Проверка заказа</p>
            <div className="mt-4 grid gap-4">
              <input
                className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                placeholder="Номер заказа, например SF-1042"
                value={lookupForm.orderId}
                onChange={(event) =>
                  setLookupForm((tek) => ({ ...tek, orderId: event.target.value }))
                }
              />
              <input
                className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                placeholder="Телефон, указанный при оформлении"
                value={lookupForm.phone}
                onChange={(event) =>
                  setLookupForm((tek) => ({ ...tek, phone: event.target.value }))
                }
              />
              <button
                className="bubble-button rounded-full bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white"
                type="button"
                onClick={handleLookup}
                disabled={lookupLoading}
              >
                {lookupLoading ? "Проверяем..." : "Проверить заказ"}
              </button>
              {lookupError ? (
                <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-900">
                  {lookupError}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] md:p-8">
            <p className="text-sm text-[var(--muted)]">Статус обращения</p>
            <div className="mt-4 grid gap-4">
              <input
                className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                placeholder="Номер обращения, например REQ-1001"
                value={requestLookupForm.requestId}
                onChange={(event) =>
                  setRequestLookupForm((tek) => ({ ...tek, requestId: event.target.value }))
                }
              />
              <input
                className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                placeholder="Телефон из обращения"
                value={requestLookupForm.phone}
                onChange={(event) =>
                  setRequestLookupForm((tek) => ({ ...tek, phone: event.target.value }))
                }
              />
              <button
                className="bubble-button rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold"
                type="button"
                onClick={handleLookupRequest}
                disabled={requestLookupLoading}
              >
                {requestLookupLoading ? "Ищем..." : "Проверить обращение"}
              </button>
              {requestLookupError ? (
                <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-900">
                  {requestLookupError}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {lookupResult ? (
          <>
            <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] md:p-8">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-[var(--muted)]">Результат проверки</p>
                  <h2 className="text-2xl font-semibold">{lookupResult.store.name}</h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Senim Verified
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {summary?.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
                  >
                    <p className="text-xs text-[var(--muted)]">{item.label}</p>
                    <p className="mt-2 text-base font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/75 p-4">
                <p className="text-sm font-medium">Комментарий магазина</p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {lookupResult.order.note || "По этому заказу пока нет дополнительного комментария."}
                </p>
              </div>

              {lookupResult.order.status === "Возврат" ? (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-900">Заказ в сценарии возврата</p>
                  <p className="mt-2 text-sm leading-6 text-amber-800">
                    Здесь уже нужен ручной разбор. Лучше сразу создать обращение, чтобы команда
                    поддержки быстрее взяла вопрос в работу.
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="text-sm font-medium">Путь заказа</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {statusTimeline.map((step) => (
                      <div
                        key={step.status}
                        className={`rounded-2xl border p-4 ${
                          step.state === "done"
                            ? "border-emerald-200 bg-emerald-50"
                            : step.state === "current"
                              ? "border-teal-200 bg-teal-50"
                              : "border-[var(--line)] bg-white/75"
                        }`}
                      >
                        <p className="text-sm font-semibold">{step.title}</p>
                        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{step.hint}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] md:p-8">
              <p className="text-sm text-[var(--muted)]">Связаться с магазином</p>
              <h2 className="mt-2 text-2xl font-semibold">Создать обращение</h2>
              <div className="mt-4 grid gap-3">
                <input
                  className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                  placeholder="Ваше имя"
                  value={ticketForm.contactName}
                  onChange={(event) =>
                    setTicketForm((tek) => ({ ...tek, contactName: event.target.value }))
                  }
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                    placeholder="Телефон"
                    value={ticketForm.contactPhone}
                    onChange={(event) =>
                      setTicketForm((tek) => ({ ...tek, contactPhone: event.target.value }))
                    }
                  />
                  <input
                    className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                    placeholder="Email (необязательно)"
                    value={ticketForm.contactEmail}
                    onChange={(event) =>
                      setTicketForm((tek) => ({ ...tek, contactEmail: event.target.value }))
                    }
                  />
                </div>
                <input
                  className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                  placeholder="Тема обращения"
                  value={ticketForm.subject}
                  onChange={(event) =>
                    setTicketForm((tek) => ({ ...tek, subject: event.target.value }))
                  }
                />
                <select
                  className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                  value={ticketForm.priority}
                  onChange={(event) =>
                    setTicketForm((tek) => ({
                      ...tek,
                      priority: event.target.value as TicketPriority,
                    }))
                  }
                >
                  {ticketPriorityOptions.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
                <textarea
                  className="min-h-[120px] rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none transition focus:border-teal-400"
                  placeholder="Опишите проблему или вопрос"
                  value={ticketForm.message}
                  onChange={(event) =>
                    setTicketForm((tek) => ({ ...tek, message: event.target.value }))
                  }
                />
                <button
                  className="bubble-button rounded-full bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white"
                  type="button"
                  onClick={handleSendTicket}
                  disabled={ticketLoading}
                >
                  {ticketLoading ? "Отправляем..." : "Отправить обращение"}
                </button>

                {ticketError ? (
                  <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-900">
                    {ticketError}
                  </p>
                ) : null}
                {ticketSuccess ? (
                  <p className="rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-900">
                    {ticketSuccess}
                  </p>
                ) : null}
              </div>
            </section>
          </>
        ) : null}

        {requestLookupResult ? (
          <section className="rounded-[28px] border border-[var(--line)] bg-[var(--card)] p-6 shadow-[var(--shadow)] lg:col-span-2 md:p-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Статус обращения</p>
                <h2 className="text-2xl font-semibold">
                  {requestLookupResult.obrashenie.publicId} · {requestLookupResult.store.name}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-800">
                  {requestLookupResult.obrashenie.status}
                </span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  {requestLookupResult.obrashenie.priority}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/75 p-4">
              <p className="text-sm font-medium">Тема обращения</p>
              <p className="mt-2 text-base font-semibold">
                {requestLookupResult.obrashenie.subject}
              </p>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {requestLookupResult.obrashenie.message}
              </p>
              <p className="mt-3 text-xs text-[var(--muted)]">
                Создано: {formatDateTime(requestLookupResult.obrashenie.createdAt)}
              </p>
            </div>

            {requestLookupResult.obrashenie.replies.length > 0 ? (
              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/75 p-4">
                <p className="text-sm font-semibold">История ответов</p>
                <div className="mt-3 space-y-3">
                  {requestLookupResult.obrashenie.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${getReplyTone(
                            reply.authorType,
                          )}`}
                        >
                          {getReplyLabel(reply.authorType)}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          {formatDateTime(reply.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6">{reply.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/75 p-4 text-sm text-[var(--muted)]">
                Пока ответов от поддержки нет. Как только команда обновит обращение, история
                появится здесь.
              </div>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}
