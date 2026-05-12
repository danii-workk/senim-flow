"use client";

import { useEffect, type ReactNode } from "react";
import {
  Customer,
  Kasanie,
  Obrashenie,
  Order,
  formatAmount,
  formatDate,
  formatDateTime,
} from "@/lib/senim-data";

type CustomerSummary = Customer & {
  orders: number;
  total: number;
  lastOrderAt?: string;
};

export type FocusTarget =
  | { kind: "order"; id: string }
  | { kind: "customer"; id: string }
  | { kind: "ticket"; id: string };

type FocusDrawerProps = {
  focus: FocusTarget | null;
  focusedOrder: Order | null;
  focusedOrderCustomer: CustomerSummary | null;
  focusedOrderTickets: Obrashenie[];
  focusedCustomer: CustomerSummary | null;
  focusedCustomerOrders: Order[];
  focusedCustomerKasaniya: Kasanie[];
  focusedCustomerTickets: Obrashenie[];
  focusedTicket: Obrashenie | null;
  focusedTicketOrder: Order | null;
  focusedTicketCustomer: CustomerSummary | null;
  onClose: () => void;
  onFocusOrder: (orderId: string) => void;
  onFocusCustomer: (customerId: string) => void;
  onFocusTicket: (ticketId: string) => void;
};

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--line)] bg-[var(--background)] px-5 py-6 text-sm text-[var(--foreground-muted)]">
      <p className="font-semibold text-[var(--foreground)]">{title}</p>
      <p className="mt-2 leading-6">{text}</p>
    </div>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-[var(--line)] bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--foreground-muted)]">
      {children}
    </span>
  );
}

export function FocusDrawer(props: FocusDrawerProps) {
  const {
    focus,
    focusedOrder,
    focusedOrderCustomer,
    focusedOrderTickets,
    focusedCustomer,
    focusedCustomerOrders,
    focusedCustomerKasaniya,
    focusedCustomerTickets,
    focusedTicket,
    focusedTicketOrder,
    focusedTicketCustomer,
    onClose,
    onFocusOrder,
    onFocusCustomer,
    onFocusTicket,
  } = props;

  useEffect(() => {
    if (!focus) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focus, onClose]);

  if (!focus) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/28 backdrop-blur-[2px]">
      <button
        aria-label="Закрыть фокус-панель"
        className="flex-1"
        type="button"
        onClick={onClose}
      />

      <aside className="panel-card-strong relative h-full w-full max-w-[560px] overflow-y-auto border-l border-[var(--line)] px-5 py-5 shadow-[0_32px_80px_rgba(15,23,42,0.22)]">
        <div className="sticky top-0 z-10 mb-5 flex items-start justify-between gap-4 rounded-[24px] border border-[var(--line)] bg-[var(--background-elevated)] px-4 py-4 backdrop-blur-xl">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--foreground-subtle)]">
              Focus mode
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
              {focus.kind === "order"
                ? "Заказ под лупой"
                : focus.kind === "customer"
                  ? "Клиент под лупой"
                  : "Тикет под лупой"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--foreground-muted)]">
              Быстрый контекст по объекту без лишних переходов между разделами.
            </p>
          </div>

          <button
            className="bubble-button rounded-full border border-[var(--line)] bg-[var(--background)] px-4 py-2 text-sm font-semibold text-[var(--foreground)]"
            type="button"
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>

        {focus.kind === "order" ? (
          focusedOrder ? (
            <div className="space-y-4">
              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">Заказ</p>
                    <h3 className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                      {focusedOrder.id}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                      {focusedOrder.item}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[var(--foreground-muted)]">Сумма</p>
                    <p className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                      {formatAmount(focusedOrder.amount)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Pill>{focusedOrder.status}</Pill>
                  <Pill>{focusedOrder.channel}</Pill>
                  <Pill>{focusedOrder.shipping}</Pill>
                  <Pill>Риск: {focusedOrder.risk}</Pill>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--foreground-subtle)]">
                      Клиент
                    </p>
                    <p className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                      {focusedOrder.customer}
                    </p>
                    {focusedOrderCustomer ? (
                      <button
                        className="bubble-button mt-3 rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                        type="button"
                        onClick={() => onFocusCustomer(focusedOrderCustomer.id)}
                      >
                        Открыть клиента
                      </button>
                    ) : null}
                  </div>

                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--foreground-subtle)]">
                      Создан
                    </p>
                    <p className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                      {formatDate(focusedOrder.createdAt)}
                    </p>
                    {focusedOrder.note ? (
                      <p className="mt-3 text-sm leading-6 text-[var(--foreground-muted)]">
                        {focusedOrder.note}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>

              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">Связанные тикеты</p>
                    <h4 className="text-lg font-semibold text-[var(--foreground)]">
                      Support по заказу
                    </h4>
                  </div>
                  <Pill>{focusedOrderTickets.length}</Pill>
                </div>
                <div className="mt-4 space-y-3">
                  {focusedOrderTickets.length > 0 ? (
                    focusedOrderTickets.map((ticket) => (
                      <button
                        key={ticket.id}
                        className="bubble-button w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 text-left"
                        type="button"
                        onClick={() => onFocusTicket(ticket.id)}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {ticket.publicId}
                          </p>
                          <Pill>{ticket.status}</Pill>
                          <Pill>{ticket.priority}</Pill>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                          {ticket.subject}
                        </p>
                      </button>
                    ))
                  ) : (
                    <EmptyState
                      title="Тикетов пока нет"
                      text="По этому заказу пока не было обращений в support."
                    />
                  )}
                </div>
              </article>
            </div>
          ) : (
            <EmptyState
              title="Заказ не найден"
              text="Похоже, заказ уже удален или не попал в текущий рабочий срез."
            />
          )
        ) : null}

        {focus.kind === "customer" ? (
          focusedCustomer ? (
            <div className="space-y-4">
              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">Клиент</p>
                    <h3 className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                      {focusedCustomer.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                      {focusedCustomer.phone || "Телефон не добавлен"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[var(--foreground-muted)]">Lifetime value</p>
                    <p className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                      {formatAmount(focusedCustomer.total)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Pill>{focusedCustomer.segment}</Pill>
                  <Pill>{focusedCustomer.source}</Pill>
                  <Pill>Контакт: {focusedCustomer.preferredContact}</Pill>
                  {focusedCustomer.vip ? <Pill>VIP</Pill> : null}
                </div>

                {focusedCustomer.note ? (
                  <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                    <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                      {focusedCustomer.note}
                    </p>
                  </div>
                ) : null}
              </article>

              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">История заказов</p>
                    <h4 className="text-lg font-semibold text-[var(--foreground)]">
                      Последние покупки
                    </h4>
                  </div>
                  <Pill>{focusedCustomerOrders.length}</Pill>
                </div>
                <div className="mt-4 space-y-3">
                  {focusedCustomerOrders.length > 0 ? (
                    focusedCustomerOrders.slice(0, 5).map((order) => (
                      <button
                        key={order.id}
                        className="bubble-button w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 text-left"
                        type="button"
                        onClick={() => onFocusOrder(order.id)}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {order.id} · {order.item}
                          </p>
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {formatAmount(order.amount)}
                          </p>
                        </div>
                        <p className="mt-2 text-sm text-[var(--foreground-muted)]">
                          {order.status} · {formatDate(order.createdAt)}
                        </p>
                      </button>
                    ))
                  ) : (
                    <EmptyState
                      title="Заказов пока нет"
                      text="У этого клиента еще нет связанных заказов в текущем срезе."
                    />
                  )}
                </div>
              </article>

              <div className="grid gap-4 xl:grid-cols-2">
                <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-[var(--foreground-muted)]">Касания</p>
                      <h4 className="text-lg font-semibold text-[var(--foreground)]">
                        Коммуникация с клиентом
                      </h4>
                    </div>
                    <Pill>{focusedCustomerKasaniya.length}</Pill>
                  </div>
                  <div className="mt-4 space-y-3">
                    {focusedCustomerKasaniya.length > 0 ? (
                      focusedCustomerKasaniya.slice(0, 4).map((touch) => (
                        <div
                          key={touch.id}
                          className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4"
                        >
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {touch.title}
                          </p>
                          <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                            {touch.kanal} · {formatDateTime(touch.createdAt)}
                          </p>
                          {touch.note ? (
                            <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                              {touch.note}
                            </p>
                          ) : null}
                        </div>
                      ))
                    ) : (
                      <EmptyState
                        title="Касаний пока нет"
                        text="История взаимодействий по этому клиенту пока пустая."
                      />
                    )}
                  </div>
                </article>

                <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-[var(--foreground-muted)]">Support</p>
                      <h4 className="text-lg font-semibold text-[var(--foreground)]">
                        Связанные обращения
                      </h4>
                    </div>
                    <Pill>{focusedCustomerTickets.length}</Pill>
                  </div>
                  <div className="mt-4 space-y-3">
                    {focusedCustomerTickets.length > 0 ? (
                      focusedCustomerTickets.slice(0, 4).map((ticket) => (
                        <button
                          key={ticket.id}
                          className="bubble-button w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 text-left"
                          type="button"
                          onClick={() => onFocusTicket(ticket.id)}
                        >
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {ticket.publicId} · {ticket.subject}
                          </p>
                          <p className="mt-2 text-sm text-[var(--foreground-muted)]">
                            {ticket.status} · {ticket.priority}
                          </p>
                        </button>
                      ))
                    ) : (
                      <EmptyState
                        title="Обращений нет"
                        text="По этому клиенту пока нет открытых или завершенных тикетов."
                      />
                    )}
                  </div>
                </article>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Клиент не найден"
              text="Карточка недоступна. Возможно, клиент удален или не попал в текущую выборку."
            />
          )
        ) : null}

        {focus.kind === "ticket" ? (
          focusedTicket ? (
            <div className="space-y-4">
              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">Тикет</p>
                    <h3 className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
                      {focusedTicket.publicId}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                      {focusedTicket.subject}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Pill>{focusedTicket.status}</Pill>
                    <Pill>{focusedTicket.priority}</Pill>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                  <p className="text-sm leading-6 text-[var(--foreground-muted)]">
                    {focusedTicket.message}
                  </p>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--foreground-subtle)]">
                      Клиент
                    </p>
                    <p className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                      {focusedTicket.contactName}
                    </p>
                    <p className="mt-2 text-sm text-[var(--foreground-muted)]">
                      {focusedTicket.contactPhone || "Телефон не указан"}
                    </p>
                    {focusedTicketCustomer ? (
                      <button
                        className="bubble-button mt-3 rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                        type="button"
                        onClick={() => onFocusCustomer(focusedTicketCustomer.id)}
                      >
                        Открыть клиента
                      </button>
                    ) : null}
                  </div>

                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--foreground-subtle)]">
                      Заказ и источник
                    </p>
                    <p className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                      {focusedTicket.order || "Без заказа"}
                    </p>
                    <p className="mt-2 text-sm text-[var(--foreground-muted)]">
                      {focusedTicket.source} · {formatDateTime(focusedTicket.createdAt)}
                    </p>
                    {focusedTicketOrder ? (
                      <button
                        className="bubble-button mt-3 rounded-full border border-[var(--line)] bg-[var(--background-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                        type="button"
                        onClick={() => onFocusOrder(focusedTicketOrder.id)}
                      >
                        Открыть заказ
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>

              <article className="rounded-[28px] border border-[var(--line)] bg-[var(--background-elevated)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--foreground-muted)]">История ответов</p>
                    <h4 className="text-lg font-semibold text-[var(--foreground)]">
                      Хронология поддержки
                    </h4>
                  </div>
                  <Pill>{focusedTicket.replies.length}</Pill>
                </div>
                <div className="mt-4 space-y-3">
                  {focusedTicket.replies.length > 0 ? (
                    focusedTicket.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Pill>{reply.authorType}</Pill>
                          <span className="text-xs text-[var(--foreground-muted)]">
                            {formatDateTime(reply.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--foreground-muted)]">
                          {reply.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      title="Ответов пока нет"
                      text="Этот тикет еще не получил ответов внутри support-цепочки."
                    />
                  )}
                </div>
              </article>
            </div>
          ) : (
            <EmptyState
              title="Тикет не найден"
              text="Обращение недоступно. Возможно, оно не попало в текущую административную выборку."
            />
          )
        ) : null}
      </aside>
    </div>
  );
}
