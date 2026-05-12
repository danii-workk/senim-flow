import {
  Channel,
  Customer,
  Order,
  OrdersFilterState,
  OrderFormState,
  OrderStatus,
  channelOptions,
  formatAmount,
  formatDate,
  mapRiskTone,
  statusOptions,
} from "@/lib/senim-data";

function toneClass(tone: "good" | "warn" | "bad") {
  if (tone === "good") return "bg-emerald-100 text-emerald-800";
  if (tone === "warn") return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

type OrdersSectionProps = {
  customers: Customer[];
  orders: Order[];
  orderForm: OrderFormState;
  filters: OrdersFilterState;
  editingOrderId: string | null;
  isSavingOrder: boolean;
  pendingStatusOrderId: string | null;
  pendingDeleteOrderId: string | null;
  onOrderFormChange: <K extends keyof OrderFormState>(
    key: K,
    value: OrderFormState[K],
  ) => void;
  onFilterChange: <K extends keyof OrdersFilterState>(
    key: K,
    value: OrdersFilterState[K],
  ) => void;
  onCreateOrder: () => void;
  onStartEdit: (order: Order) => void;
  onCancelEdit: () => void;
  onDeleteOrder: (orderId: string) => void;
  onFocusOrder: (orderId: string) => void;
  onStatusChange: (orderId: string, nextStatus: OrderStatus) => void;
};

export function OrdersSection({
  customers,
  orders,
  orderForm,
  filters,
  editingOrderId,
  isSavingOrder,
  pendingStatusOrderId,
  pendingDeleteOrderId,
  onOrderFormChange,
  onFilterChange,
  onCreateOrder,
  onStartEdit,
  onCancelEdit,
  onDeleteOrder,
  onFocusOrder,
  onStatusChange,
}: OrdersSectionProps) {
  return (
    <div className="grid gap-4 2xl:grid-cols-[430px_minmax(0,1fr)]">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Новый заказ</p>
            <h2 className="text-xl font-semibold">
              {editingOrderId ? "Редактировать заказ" : "Добавить вручную"}
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-800">
            Рабочая форма
          </span>
        </div>

        <div className="mt-4 grid gap-3">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Клиент</span>
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              list="customer-options"
              placeholder="Например, Amina K."
              value={orderForm.customer}
              onChange={(event) => onOrderFormChange("customer", event.target.value)}
              disabled={isSavingOrder}
            />
          </label>

          <datalist id="customer-options">
            {customers.map((customer) => (
              <option key={customer.id} value={customer.name} />
            ))}
          </datalist>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Товар</span>
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Например, Костюм oversize / Beige"
              value={orderForm.item}
              onChange={(event) => onOrderFormChange("item", event.target.value)}
              disabled={isSavingOrder}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Канал</span>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={orderForm.channel}
                onChange={(event) =>
                  onOrderFormChange("channel", event.target.value as Channel)
                }
                disabled={isSavingOrder}
              >
                {channelOptions.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Сумма</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                inputMode="numeric"
                placeholder="25000"
                value={orderForm.amount}
                onChange={(event) => onOrderFormChange("amount", event.target.value)}
                disabled={isSavingOrder}
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Статус</span>
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              value={orderForm.status}
              onChange={(event) =>
                onOrderFormChange("status", event.target.value as OrderStatus)
              }
              disabled={isSavingOrder}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Комментарий к заказу</span>
            <textarea
              className="min-h-[96px] rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Что важно помнить по этому заказу: окно доставки, тон общения, особые условия."
              value={orderForm.note}
              onChange={(event) => onOrderFormChange("note", event.target.value)}
              disabled={isSavingOrder}
            />
          </label>

          <button
            className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
            type="button"
            onClick={onCreateOrder}
            disabled={isSavingOrder}
          >
            {isSavingOrder
              ? "Сохраняем..."
              : editingOrderId
                ? "Сохранить изменения"
                : "Добавить заказ"}
          </button>

          {editingOrderId ? (
            <button
              className="bubble-button rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
              type="button"
              onClick={onCancelEdit}
              disabled={isSavingOrder}
            >
              Отменить
            </button>
          ) : null}
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm text-[var(--muted)]">Заказы</p>
            <h2 className="text-xl font-semibold">Живой список заказов</h2>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Теперь в заказе хранится и рабочий комментарий, чтобы команда не теряла контекст.
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <div className="mb-4 grid gap-3 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Поиск по клиенту, товару, номеру заказа или комментарию"
              value={filters.query}
              onChange={(event) => onFilterChange("query", event.target.value)}
            />
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              value={filters.status}
              onChange={(event) =>
                onFilterChange("status", event.target.value as OrdersFilterState["status"])
              }
            >
              <option value="Все">Все статусы</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              value={filters.channel}
              onChange={(event) =>
                onFilterChange("channel", event.target.value as OrdersFilterState["channel"])
              }
            >
              <option value="Все">Все каналы</option>
              {channelOptions.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </select>
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500 md:col-span-3"
              value={filters.sort}
              onChange={(event) =>
                onFilterChange("sort", event.target.value as OrdersFilterState["sort"])
              }
            >
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="amount_desc">Сумма: по убыванию</option>
              <option value="amount_asc">Сумма: по возрастанию</option>
            </select>
          </div>

          <table className="min-w-full border-separate border-spacing-y-2">
            <thead>
              <tr className="text-left text-xs text-[var(--muted)] md:text-sm">
                <th className="px-3">Заказ</th>
                <th className="px-3">Клиент</th>
                <th className="px-3">Канал</th>
                <th className="px-3">Сумма</th>
                <th className="px-3">Дата</th>
                <th className="px-3">Статус</th>
                <th className="px-3">Доставка</th>
                <th className="px-3">Риск</th>
                <th className="px-3">Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="bg-white/75 text-sm shadow-sm">
                  <td className="rounded-l-xl px-3 py-3 font-semibold">
                    <div>{order.id}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{order.item}</div>
                    {order.note ? (
                      <div className="mt-2 max-w-[280px] text-xs leading-5 text-[var(--muted)]">
                        {order.note}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">{order.customer}</td>
                  <td className="px-3 py-3">{order.channel}</td>
                  <td className="px-3 py-3 font-medium">{formatAmount(order.amount)}</td>
                  <td className="px-3 py-3 text-xs text-[var(--muted)]">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-3 py-3">
                    <select
                      className="rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold outline-none"
                      value={order.status}
                      onChange={(event) =>
                        onStatusChange(order.id, event.target.value as OrderStatus)
                      }
                      disabled={pendingStatusOrderId === order.id}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">{order.shipping}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${toneClass(
                        mapRiskTone(order.risk),
                      )}`}
                    >
                      {order.risk}
                    </span>
                  </td>
                  <td className="rounded-r-xl px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                        type="button"
                        onClick={() => onFocusOrder(order.id)}
                      >
                        Фокус
                      </button>
                      <button
                        className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                        type="button"
                        onClick={() => onStartEdit(order)}
                        disabled={pendingDeleteOrderId === order.id || isSavingOrder}
                      >
                        Изменить
                      </button>
                      <button
                        className="bubble-button rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        disabled={pendingDeleteOrderId === order.id}
                      >
                        {pendingDeleteOrderId === order.id ? "Удаляем..." : "Удалить"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
