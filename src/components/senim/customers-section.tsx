import {
  Channel,
  Customer,
  CustomersFilterState,
  CustomerFormState,
  Kasanie,
  KasanieFormState,
  Order,
  channelOptions,
  customerSegmentOptions,
  formatAmount,
  formatDate,
  formatDateTime,
} from "@/lib/senim-data";

type CustomerSummary = Customer & {
  orders: number;
  total: number;
  lastOrderAt?: string;
};

type CustomersSectionProps = {
  customerForm: CustomerFormState;
  customerCount: number;
  customerSummaries: CustomerSummary[];
  filters: CustomersFilterState;
  canDeleteCustomers?: boolean;
  editingCustomerId: string | null;
  selectedCustomer: CustomerSummary | null;
  selectedCustomerOrders: Order[];
  selectedCustomerKasaniya: Kasanie[];
  kasanieForm: KasanieFormState;
  isSavingCustomer: boolean;
  isSavingKasanie: boolean;
  pendingDeleteCustomerId: string | null;
  onCustomerFormChange: <K extends keyof CustomerFormState>(
    key: K,
    value: CustomerFormState[K],
  ) => void;
  onKasanieFormChange: <K extends keyof KasanieFormState>(
    key: K,
    value: KasanieFormState[K],
  ) => void;
  onFilterChange: <K extends keyof CustomersFilterState>(
    key: K,
    value: CustomersFilterState[K],
  ) => void;
  onSaveCustomer: () => void;
  onSaveKasanie: () => void;
  onSelectCustomer: (customerId: string) => void;
  onFocusCustomer: (customerId: string) => void;
  onStartEditCustomer: (customer: Customer) => void;
  onCancelEditCustomer: () => void;
  onDeleteCustomer: (customerId: string) => void;
};

export function CustomersSection({
  customerForm,
  customerCount,
  customerSummaries,
  filters,
  canDeleteCustomers = true,
  editingCustomerId,
  selectedCustomer,
  selectedCustomerOrders,
  selectedCustomerKasaniya,
  kasanieForm,
  isSavingCustomer,
  isSavingKasanie,
  pendingDeleteCustomerId,
  onCustomerFormChange,
  onKasanieFormChange,
  onFilterChange,
  onSaveCustomer,
  onSaveKasanie,
  onSelectCustomer,
  onFocusCustomer,
  onStartEditCustomer,
  onCancelEditCustomer,
  onDeleteCustomer,
}: CustomersSectionProps) {
  return (
    <div className="grid gap-4 2xl:grid-cols-[460px_minmax(0,1fr)]">
      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Профиль клиента</p>
            <h2 className="text-xl font-semibold">
              {editingCustomerId ? "Редактировать клиента" : "Добавить в базу"}
            </h2>
          </div>
          <span className="rounded-full bg-stone-200 px-3 py-1 text-[11px] font-semibold text-stone-700">
            Рабочая форма
          </span>
        </div>

        <div className="mt-4 grid gap-3">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Имя клиента</span>
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Например, Alina B."
              value={customerForm.name}
              onChange={(event) => onCustomerFormChange("name", event.target.value)}
              disabled={isSavingCustomer}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Телефон</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                placeholder="+7 777 000 00 00"
                value={customerForm.phone}
                onChange={(event) => onCustomerFormChange("phone", event.target.value)}
                disabled={isSavingCustomer}
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Город</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                placeholder="Алматы"
                value={customerForm.city}
                onChange={(event) => onCustomerFormChange("city", event.target.value)}
                disabled={isSavingCustomer}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Источник</span>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={customerForm.source}
                onChange={(event) =>
                  onCustomerFormChange("source", event.target.value as Channel)
                }
                disabled={isSavingCustomer}
              >
                {channelOptions.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Предпочитает контакт</span>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={customerForm.preferredContact}
                onChange={(event) =>
                  onCustomerFormChange("preferredContact", event.target.value as Channel)
                }
                disabled={isSavingCustomer}
              >
                {channelOptions.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Сегмент</span>
              <select
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={customerForm.segment}
                onChange={(event) =>
                  onCustomerFormChange("segment", event.target.value as CustomerFormState["segment"])
                }
                disabled={isSavingCustomer}
              >
                {customerSegmentOptions.map((segment) => (
                  <option key={segment} value={segment}>
                    {segment}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Теги</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                placeholder="vip, repeat, promo"
                value={customerForm.tags}
                onChange={(event) => onCustomerFormChange("tags", event.target.value)}
                disabled={isSavingCustomer}
              />
            </label>
            <label className="flex items-end gap-2 rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={customerForm.vip}
                onChange={(event) => onCustomerFormChange("vip", event.target.checked)}
                disabled={isSavingCustomer}
              />
              VIP
            </label>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Заметка</span>
            <textarea
              className="min-h-[88px] rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Например, любит подтверждение заказа голосовым или реагирует на акции."
              value={customerForm.note}
              onChange={(event) => onCustomerFormChange("note", event.target.value)}
              disabled={isSavingCustomer}
            />
          </label>

          <button
            className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
            type="button"
            onClick={onSaveCustomer}
            disabled={isSavingCustomer}
          >
            {isSavingCustomer
              ? "Сохраняем..."
              : editingCustomerId
                ? "Обновить клиента"
                : "Добавить клиента"}
          </button>

          {editingCustomerId ? (
            <div className="flex flex-wrap gap-2">
              <button
                className="bubble-button rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
                type="button"
                onClick={onCancelEditCustomer}
                disabled={isSavingCustomer}
              >
                Отменить
              </button>
              {canDeleteCustomers ? (
                <button
                  className="bubble-button rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                  type="button"
                  onClick={() => onDeleteCustomer(editingCustomerId)}
                  disabled={pendingDeleteCustomerId === editingCustomerId}
                >
                    {pendingDeleteCustomerId === editingCustomerId ? "Удаляем..." : "Удалить из базы"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Клиенты</p>
              <h2 className="text-xl font-semibold">База покупателей</h2>
            </div>
            <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
              {customerCount} клиентов
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[1.2fr_0.8fr]">
            <input
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              placeholder="Поиск по имени, телефону, городу, сегменту или тегам"
              value={filters.query}
              onChange={(event) => onFilterChange("query", event.target.value)}
            />
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
              value={filters.source}
              onChange={(event) =>
                onFilterChange("source", event.target.value as CustomersFilterState["source"])
              }
            >
              <option value="Все">Все источники</option>
              {channelOptions.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </select>
            <select
              className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500 md:col-span-2"
              value={filters.sort}
              onChange={(event) =>
                onFilterChange("sort", event.target.value as CustomersFilterState["sort"])
              }
            >
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="value_desc">По сумме покупок вниз</option>
              <option value="value_asc">По сумме покупок вверх</option>
            </select>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {customerSummaries.map((customer) => (
              <div
                key={customer.id}
                className={`rounded-2xl border p-4 transition ${
                  selectedCustomer?.id === customer.id
                    ? "border-teal-500 bg-teal-50/70"
                    : "border-[var(--line)] bg-white/75"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{customer.name}</p>
                      {customer.vip ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold uppercase text-amber-800">
                          VIP
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {customer.phone || "Телефон не добавлен"}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {customer.orders} заказ(а) · {customer.segment} · {customer.source}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Последняя активность: {formatDate(customer.lastOrderAt || customer.createdAt)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatAmount(customer.total)}</p>
                  {canDeleteCustomers ? (
                    <button
                      className="bubble-button rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                      type="button"
                      onClick={() => onDeleteCustomer(customer.id)}
                      disabled={pendingDeleteCustomerId === customer.id}
                    >
                        {pendingDeleteCustomerId === customer.id ? "Удаляем..." : "Удалить из базы"}
                    </button>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {customer.city ? (
                    <span className="rounded-full bg-stone-200 px-2.5 py-1 text-[11px] font-medium text-stone-700">
                      {customer.city}
                    </span>
                  ) : null}
                  <span className="rounded-full bg-teal-100 px-2.5 py-1 text-[11px] font-medium text-teal-800">
                    Контакт: {customer.preferredContact}
                  </span>
                  {customer.tags.slice(0, 3).map((tag) => (
                    <span
                      key={`${customer.id}-${tag}`}
                      className="rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-medium text-sky-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                    type="button"
                    onClick={() => onFocusCustomer(customer.id)}
                  >
                    Р¤РѕРєСѓСЃ
                  </button>
                  <button
                    className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                    type="button"
                    onClick={() => onSelectCustomer(customer.id)}
                  >
                    Открыть карточку
                  </button>
                  <button
                    className="bubble-button rounded-full border border-[var(--line)] bg-white px-3 py-2 text-xs font-semibold"
                    type="button"
                    onClick={() => onStartEditCustomer(customer)}
                  >
                    Изменить
                  </button>
                </div>

                {customer.note ? (
                  <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{customer.note}</p>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {selectedCustomer ? (
          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm text-[var(--muted)]">Карточка клиента</p>
                  <h3 className="text-xl font-semibold">{selectedCustomer.name}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {selectedCustomer.phone || "Телефон пока не добавлен"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
                    {selectedCustomer.segment}
                  </span>
                  {selectedCustomer.vip ? (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                      VIP
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                  <p className="text-xs text-[var(--muted)]">Lifetime value</p>
                  <p className="mt-2 text-xl font-semibold">
                    {formatAmount(selectedCustomer.total)}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {selectedCustomer.orders} заказ(а) · {selectedCustomer.source}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                  <p className="text-xs text-[var(--muted)]">Контакт и город</p>
                  <p className="mt-2 text-base font-semibold">
                    {selectedCustomer.preferredContact}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {selectedCustomer.city || "Город не указан"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                  <p className="text-xs text-[var(--muted)]">Добавлен</p>
                  <p className="mt-2 text-base font-semibold">
                    {formatDate(selectedCustomer.createdAt)}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    Последний заказ: {formatDate(selectedCustomer.lastOrderAt)}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                <p className="text-sm font-medium">Свойства клиента</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedCustomer.tags.length > 0 ? (
                    selectedCustomer.tags.map((tag) => (
                      <span
                        key={`${selectedCustomer.id}-${tag}`}
                        className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-800"
                      >
                        #{tag}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-medium text-stone-700">
                      Без тегов
                    </span>
                  )}
                </div>
                {selectedCustomer.note ? (
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {selectedCustomer.note}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white/80 p-4">
                <p className="text-sm text-[var(--muted)]">История заказов клиента</p>
                <div className="mt-3 space-y-2">
                  {selectedCustomerOrders.length > 0 ? (
                    selectedCustomerOrders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-[var(--line)] bg-white p-3 text-sm"
                      >
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="font-semibold">
                              {order.id} · {order.item}
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {order.channel} · {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatAmount(order.amount)}</p>
                            <p className="mt-1 text-xs text-[var(--muted)]">{order.status}</p>
                          </div>
                        </div>
                        {order.note ? (
                          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                            {order.note}
                          </p>
                        ) : null}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--muted)]">
                      У выбранного клиента пока нет заказов.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
                <p className="text-sm text-[var(--muted)]">Лог касаний</p>
                <h3 className="text-xl font-semibold">История контактов с клиентом</h3>
                <div className="mt-4 space-y-3">
                  {selectedCustomerKasaniya.length > 0 ? (
                    selectedCustomerKasaniya.map((kasanie) => (
                      <div
                        key={kasanie.id}
                        className="rounded-2xl border border-[var(--line)] bg-white/80 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold">{kasanie.title}</p>
                              <span className="rounded-full bg-teal-100 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
                                {kasanie.kanal}
                              </span>
                              <span className="rounded-full bg-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                                {kasanie.direction === "incoming" ? "Входящее" : "Исходящее"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {formatDateTime(kasanie.createdAt)} · {kasanie.source}
                            </p>
                          </div>
                        </div>
                        {kasanie.note ? (
                          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                            {kasanie.note}
                          </p>
                        ) : null}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/65 p-4 text-sm text-[var(--muted)]">
                      Пока нет касаний по этому клиенту.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
                <p className="text-sm text-[var(--muted)]">Новое касание</p>
                <h3 className="text-xl font-semibold">Добавить контакт в историю</h3>
                <div className="mt-4 grid gap-3">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Заголовок</span>
                    <input
                      className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                      placeholder="Например, подтвердили оплату"
                      value={kasanieForm.title}
                      onChange={(event) => onKasanieFormChange("title", event.target.value)}
                      disabled={isSavingKasanie}
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-sm">
                      <span className="font-medium">Канал</span>
                      <select
                        className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                        value={kasanieForm.kanal}
                        onChange={(event) =>
                          onKasanieFormChange("kanal", event.target.value as Channel)
                        }
                        disabled={isSavingKasanie}
                      >
                        {channelOptions.map((channel) => (
                          <option key={channel} value={channel}>
                            {channel}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="grid gap-1.5 text-sm">
                      <span className="font-medium">Направление</span>
                      <select
                        className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                        value={kasanieForm.direction}
                        onChange={(event) =>
                          onKasanieFormChange(
                            "direction",
                            event.target.value as KasanieFormState["direction"],
                          )
                        }
                        disabled={isSavingKasanie}
                      >
                        <option value="outgoing">Исходящее</option>
                        <option value="incoming">Входящее</option>
                      </select>
                    </label>
                  </div>

                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Комментарий</span>
                    <textarea
                      className="min-h-[96px] rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                      placeholder="Что сказал клиент, что обещали сделать, какой следующий шаг."
                      value={kasanieForm.note}
                      onChange={(event) => onKasanieFormChange("note", event.target.value)}
                      disabled={isSavingKasanie}
                    />
                  </label>

                  <button
                    className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                    type="button"
                    onClick={onSaveKasanie}
                    disabled={isSavingKasanie}
                  >
                    {isSavingKasanie ? "Сохраняем..." : "Добавить касание"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
