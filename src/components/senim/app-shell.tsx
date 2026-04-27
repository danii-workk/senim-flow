"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  canDeleteCustomers,
  canManageTeam,
  canManageSettings,
  canUseSection,
  roleLabel,
} from "@/lib/senim-access";
import { buildInboxSnapshot } from "@/lib/senim-inbox";
import {
  AdminFiltersState,
  AnalyticsSnapshot,
  AppSection,
  Customer,
  CustomerFormState,
  CustomersFilterState,
  InboxIntakeFormState,
  InboxItem,
  InboxThread,
  Integraciya,
  Kasanie,
  KasanieFormState,
  Napominka,
  NapominkaFormState,
  Obrashenie,
  Order,
  OrderFormState,
  OrdersFilterState,
  OrderStatus,
  SessionUserProfile,
  TeamMemberFormState,
  TeamMemberProfile,
  formatAmount,
  statusOptions,
  ticketStatusOptions,
} from "@/lib/senim-data";
import { AdminSection } from "./admin-section";
import { CustomersSection } from "./customers-section";
import { InboxSection } from "./inbox-section";
import { IntegrationsSection } from "./integrations-section";
import { MessagesSection } from "./messages-section";
import { OrdersSection } from "./orders-section";
import { OverviewSection } from "./overview-section";
import { TeamSection } from "./team-section";
import { TrustSection } from "./trust-section";

type SessionUser = SessionUserProfile;

type MenuItem = {
  id: AppSection;
  label: string;
  hint: string;
  icon: string;
};

const menuItems: MenuItem[] = [
  { id: "inbox", label: "Очередь", hint: "Операционная лента", icon: "◔" },
  { id: "messages", label: "Inbox-ы", hint: "Диалоги по каналам", icon: "◑" },
  { id: "team", label: "Команда", hint: "Роли и доступы", icon: "◈" },
  { id: "overview", label: "Обзор", hint: "Метрики и прибыль", icon: "◉" },
  { id: "orders", label: "Заказы", hint: "Продажи и статусы", icon: "◌" },
  { id: "customers", label: "Клиенты", hint: "Карточки и база", icon: "◎" },
  { id: "trust", label: "Доверие", hint: "Senim Verified", icon: "◍" },
  { id: "integrations", label: "Интеграции", hint: "Каналы и follow-up", icon: "◈" },
  { id: "admin", label: "Админ", hint: "Проблемы и support", icon: "◆" },
];

const allOrdersStatus = "Все" as OrdersFilterState["status"];
const allOrderChannels = "Все" as OrdersFilterState["channel"];
const allCustomerSources = "Все" as CustomersFilterState["source"];

const sectionMeta: Record<AppSection, { title: string; lead: string; helper: string }> = {
  inbox: {
    title: "Главная очередь",
    lead: "Все срочные точки магазина в одной ленте: обращения, оплаты, follow-up и возвраты.",
    helper: "Это стартовая панель для команды, когда нужно быстро понять, что тормозит продажи прямо сейчас.",
  },
  messages: {
    title: "Командные inbox-ы",
    lead: "Отдельный слой сообщений из Instagram, WhatsApp и других каналов, где роли уже реально разделены.",
    helper: "Здесь seller отвечает по своим диалогам, manager держит сложные кейсы, а admin видит всю картину целиком.",
  },
  team: {
    title: "Команда магазина",
    lead: "Отдельные аккаунты для manager и seller, чтобы поддержка, продажи и inbox работали как у реального SaaS, а не под одним логином.",
    helper: "Здесь admin управляет ролями, доступами и паролями команды без ручных изменений в базе.",
  },
  overview: {
    title: "Панель магазина",
    lead: "Ключевые цифры по выручке, прибыли, базе клиентов и качеству потока.",
    helper: "Обзор нужен, чтобы не тонуть в деталях и сразу видеть состояние магазина целиком.",
  },
  orders: {
    title: "Работа с заказами",
    lead: "Продажи, статусы, комментарии и ручное управление заказами в одном месте.",
    helper: "Здесь команда должна за минуты понимать, что оплачено, что зависло и что нужно довести до конца.",
  },
  customers: {
    title: "Клиентская база",
    lead: "Карточки покупателей, история заказов, VIP-сегмент, теги и касания.",
    helper: "Раздел помогает растить повторные продажи и не терять отношения после первой покупки.",
  },
  trust: {
    title: "Контур доверия",
    lead: "Все, что усиливает надежность магазина для клиента и готовит фундамент под Senim Verified.",
    helper: "Здесь мы собираем trust-layer, который потом можно показать наружу как признак прозрачного магазина.",
  },
  integrations: {
    title: "Интеграции и follow-up",
    lead: "Подключения к каналам, ручные сценарии и следующий операционный шаг по клиенту.",
    helper: "Здесь живет точка роста, откуда продукт будет расширяться в WhatsApp, Instagram и внешние webhooks.",
  },
  admin: {
    title: "Admin desk",
    lead: "Очередь проблем пользователей, ответы поддержки и внутренняя координация команды.",
    helper: "Роль admin и manager здесь не декоративная: раздел доступен только тем, кто реально закрывает эскалации.",
  },
};

type AppShellProps = {
  user: SessionUser | null;
  orders: Order[];
  customers: Customer[];
  analytics: AnalyticsSnapshot;
  integrations: Integraciya[];
  followUps: Napominka[];
  kasaniya: Kasanie[];
  obrasheniya: Obrashenie[];
  inboxThreads: InboxThread[];
  teamMembers: TeamMemberProfile[];
  settingsForm: { profitMarginPercent: string; monthlyProfitGoal: string };
  napominkaForm: NapominkaFormState;
  kasanieForm: KasanieFormState;
  teamForm: TeamMemberFormState;
  intakeForm: InboxIntakeFormState;
  orderForm: OrderFormState;
  customerForm: CustomerFormState;
  ordersFilters: OrdersFilterState;
  customersFilters: CustomersFilterState;
  adminFilters: AdminFiltersState;
  editingOrderId: string | null;
  editingCustomerId: string | null;
  selectedCustomerId: string | null;
  isBootstrapping: boolean;
  isRefreshingLists: boolean;
  bootstrapError: string;
  feedback: { type: "success" | "error" | "info"; message: string } | null;
  isSavingOrder: boolean;
  isSavingCustomer: boolean;
  isSavingSettings: boolean;
  isSavingNapominka: boolean;
  isSavingKasanie: boolean;
  isSavingTeamMember: boolean;
  isSubmittingIntake: boolean;
  pendingNapominkaId: string | null;
  pendingIntegraciyaId: string | null;
  pendingStatusOrderId: string | null;
  pendingDeleteOrderId: string | null;
  pendingDeleteCustomerId: string | null;
  pendingDeleteTeamMemberId: string | null;
  pendingObrashenieId: string | null;
  pendingInboxId: string | null;
  editingTeamMemberId: string | null;
  onOrderFormChange: <K extends keyof OrderFormState>(key: K, value: OrderFormState[K]) => void;
  onCustomerFormChange: <K extends keyof CustomerFormState>(
    key: K,
    value: CustomerFormState[K],
  ) => void;
  onTeamFormChange: <K extends keyof TeamMemberFormState>(
    key: K,
    value: TeamMemberFormState[K],
  ) => void;
  onIntakeFormChange: <K extends keyof InboxIntakeFormState>(
    key: K,
    value: InboxIntakeFormState[K],
  ) => void;
  onOrdersFilterChange: <K extends keyof OrdersFilterState>(
    key: K,
    value: OrdersFilterState[K],
  ) => void;
  onCustomersFilterChange: <K extends keyof CustomersFilterState>(
    key: K,
    value: CustomersFilterState[K],
  ) => void;
  onAdminFilterChange: <K extends keyof AdminFiltersState>(
    key: K,
    value: AdminFiltersState[K],
  ) => void;
  onSettingsFormChange: <K extends "profitMarginPercent" | "monthlyProfitGoal">(
    key: K,
    value: { profitMarginPercent: string; monthlyProfitGoal: string }[K],
  ) => void;
  onNapominkaFormChange: <K extends keyof NapominkaFormState>(
    key: K,
    value: NapominkaFormState[K],
  ) => void;
  onKasanieFormChange: <K extends keyof KasanieFormState>(
    key: K,
    value: KasanieFormState[K],
  ) => void;
  onCreateOrder: () => void;
  onSaveCustomer: () => void;
  onSaveTeamMember: () => void;
  onSaveSettings: () => void;
  onSaveNapominka: () => void;
  onSaveKasanie: () => void;
  onSaveObrashenie: (
    id: string,
    status: Obrashenie["status"],
    priority: Obrashenie["priority"],
    internalNote: string,
    replyMessage: string,
  ) => void;
  onSendInboxReply: (threadId: string, body: string) => void;
  onUpdateInbox: (
    threadId: string,
    payload: { status?: string; assignedRole?: string; markRead?: boolean },
  ) => void;
  onSubmitIntake: () => void;
  onToggleNapominka: (napominkaId: string, done: boolean) => void;
  onToggleIntegraciya: (integrId: string) => void;
  onStartEditOrder: (order: Order) => void;
  onCancelEditOrder: () => void;
  onStartEditCustomer: (customer: Customer) => void;
  onCancelEditCustomer: () => void;
  onStartEditTeamMember: (member: TeamMemberProfile) => void;
  onCancelEditTeamMember: () => void;
  onDeleteOrder: (orderId: string) => void;
  onDeleteCustomer: (customerId: string) => void;
  onDeleteTeamMember: (teamMemberId: string) => void;
  onSelectCustomer: (customerId: string) => void;
  onStatusChange: (orderId: string, nextStatus: OrderStatus) => void;
  onLogout: () => void | Promise<void>;
};

function shellButtonClass(isActive: boolean) {
  return [
    "flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition",
    isActive
      ? "border-transparent bg-[var(--brand)] text-white shadow-[0_16px_30px_rgba(15,118,110,0.25)]"
      : "border-[var(--line)] bg-[var(--background-elevated)] text-[var(--foreground)] hover:border-[var(--line-strong)]",
  ].join(" ");
}

export function AppShell({
  user,
  orders,
  customers,
  analytics,
  integrations,
  followUps,
  kasaniya,
  obrasheniya,
  inboxThreads,
  teamMembers,
  settingsForm,
  napominkaForm,
  kasanieForm,
  teamForm,
  intakeForm,
  orderForm,
  customerForm,
  ordersFilters,
  customersFilters,
  adminFilters,
  editingOrderId,
  editingCustomerId,
  selectedCustomerId,
  isBootstrapping,
  isRefreshingLists,
  bootstrapError,
  feedback,
  isSavingOrder,
  isSavingCustomer,
  isSavingSettings,
  isSavingNapominka,
  isSavingKasanie,
  isSavingTeamMember,
  isSubmittingIntake,
  pendingNapominkaId,
  pendingIntegraciyaId,
  pendingStatusOrderId,
  pendingDeleteOrderId,
  pendingDeleteCustomerId,
  pendingDeleteTeamMemberId,
  pendingObrashenieId,
  pendingInboxId,
  editingTeamMemberId,
  onOrderFormChange,
  onCustomerFormChange,
  onTeamFormChange,
  onIntakeFormChange,
  onOrdersFilterChange,
  onCustomersFilterChange,
  onAdminFilterChange,
  onSettingsFormChange,
  onNapominkaFormChange,
  onKasanieFormChange,
  onCreateOrder,
  onSaveCustomer,
  onSaveTeamMember,
  onSaveSettings,
  onSaveNapominka,
  onSaveKasanie,
  onSaveObrashenie,
  onSendInboxReply,
  onUpdateInbox,
  onSubmitIntake,
  onToggleNapominka,
  onToggleIntegraciya,
  onStartEditOrder,
  onCancelEditOrder,
  onStartEditCustomer,
  onCancelEditCustomer,
  onStartEditTeamMember,
  onCancelEditTeamMember,
  onDeleteOrder,
  onDeleteCustomer,
  onDeleteTeamMember,
  onSelectCustomer,
  onStatusChange,
  onLogout,
}: AppShellProps) {
  const [activeSection, setActiveSection] = useState<AppSection>("inbox");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentRole = user?.role ?? "ADMIN";
  const visibleMenu = useMemo(
    () => menuItems.filter((item) => canUseSection(currentRole, item.id)),
    [currentRole],
  );
  const resolvedSection = visibleMenu.some((item) => item.id === activeSection)
    ? activeSection
    : (visibleMenu[0]?.id ?? "overview");

  const customerSummaries = useMemo(() => {
    const stats = new Map<string, { orders: number; total: number; lastOrderAt?: string }>();

    orders.forEach((order) => {
      const key = order.customerId ?? order.customer;
      const current = stats.get(key) ?? { orders: 0, total: 0, lastOrderAt: undefined };
      current.orders += 1;
      current.total += order.amount;

      const prevTime = new Date(current.lastOrderAt ?? 0).getTime();
      const nextTime = new Date(order.createdAt ?? 0).getTime();
      if (!current.lastOrderAt || nextTime > prevTime) {
        current.lastOrderAt = order.createdAt;
      }

      stats.set(key, current);
    });

    return customers.map((customer) => {
      const info = stats.get(customer.id) ?? stats.get(customer.name) ?? {
        orders: 0,
        total: 0,
        lastOrderAt: undefined,
      };

      return {
        ...customer,
        orders: info.orders,
        total: info.total,
        lastOrderAt: info.lastOrderAt,
      };
    });
  }, [customers, orders]);

  const filteredOrders = useMemo(() => {
    const list = orders.filter((order) => {
      const matchesQuery =
        !ordersFilters.query ||
        `${order.id} ${order.customer} ${order.item} ${order.note}`
          .toLowerCase()
          .includes(ordersFilters.query.toLowerCase());
      const matchesStatus =
        ordersFilters.status === allOrdersStatus || order.status === ordersFilters.status;
      const matchesChannel =
        ordersFilters.channel === allOrderChannels || order.channel === ordersFilters.channel;

      return matchesQuery && matchesStatus && matchesChannel;
    });

    return [...list].sort((left, right) => {
      if (ordersFilters.sort === "amount_desc") return right.amount - left.amount;
      if (ordersFilters.sort === "amount_asc") return left.amount - right.amount;
      const leftTime = new Date(left.createdAt ?? 0).getTime();
      const rightTime = new Date(right.createdAt ?? 0).getTime();
      return ordersFilters.sort === "oldest" ? leftTime - rightTime : rightTime - leftTime;
    });
  }, [orders, ordersFilters]);

  const filteredCustomers = useMemo(() => {
    const list = customerSummaries.filter((customer) => {
      const haystack = [
        customer.name,
        customer.phone,
        customer.note,
        customer.city,
        customer.segment,
        customer.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      const matchesQuery =
        !customersFilters.query || haystack.includes(customersFilters.query.toLowerCase());
      const matchesSource =
        customersFilters.source === allCustomerSources ||
        customer.source === customersFilters.source;

      return matchesQuery && matchesSource;
    });

    return [...list].sort((left, right) => {
      if (customersFilters.sort === "value_desc") return right.total - left.total;
      if (customersFilters.sort === "value_asc") return left.total - right.total;
      const leftTime = new Date(left.createdAt ?? 0).getTime();
      const rightTime = new Date(right.createdAt ?? 0).getTime();
      return customersFilters.sort === "oldest" ? leftTime - rightTime : rightTime - leftTime;
    });
  }, [customerSummaries, customersFilters]);

  const inboxSnapshot = useMemo(
    () => buildInboxSnapshot({ orders, followUps, obrasheniya }),
    [followUps, obrasheniya, orders],
  );

  const activeCustomer = useMemo(
    () => customerSummaries.find((customer) => customer.id === selectedCustomerId) ?? null,
    [customerSummaries, selectedCustomerId],
  );

  const activeCustomerOrders = useMemo(() => {
    if (!activeCustomer) return [];
    return orders
      .filter(
        (order) => order.customerId === activeCustomer.id || order.customer === activeCustomer.name,
      )
      .sort(
        (left, right) =>
          new Date(right.createdAt ?? 0).getTime() - new Date(left.createdAt ?? 0).getTime(),
      );
  }, [activeCustomer, orders]);

  const activeCustomerKasaniya = useMemo(() => {
    if (!activeCustomer) return [];
    return kasaniya.filter((item) => item.customerId === activeCustomer.id);
  }, [activeCustomer, kasaniya]);

  const kpiCards = useMemo(
    () => [
      {
        label: "Выручка",
        value: formatAmount(analytics.totalRevenue),
        delta: `${analytics.totalOrders} заказов в базе`,
      },
      {
        label: "Прибыль",
        value: formatAmount(analytics.estimatedProfit),
        delta: `${analytics.profitMarginPercent}% маржи по магазину`,
      },
      {
        label: "Активные клиенты",
        value: String(analytics.activeCustomers),
        delta: `${analytics.vipCustomers} VIP в базе`,
      },
      {
        label: "Ждет оплаты",
        value: formatAmount(analytics.pendingPaymentAmount),
        delta: "Сумма, которую можно быстро дожать",
      },
      {
        label: "Senim Score",
        value: `${analytics.senimScore}/100`,
        delta: `${analytics.highRiskOrders} заказов в зоне риска`,
      },
    ],
    [analytics],
  );

  const smartSignals = useMemo(() => {
    const activeFollowUps = followUps.filter((item) => !item.done).length;

    return [
      inboxSnapshot.high > 0
        ? `Во входящей очереди ${inboxSnapshot.high} задач высокого приоритета.`
        : "Срочных задач во входящей очереди сейчас нет.",
      analytics.pendingPaymentAmount > 0
        ? `По оплатам подвисло ${formatAmount(analytics.pendingPaymentAmount)}.`
        : "По оплатам сейчас чисто, крупных зависших сумм нет.",
      analytics.topCustomerValue > 0
        ? `Топ-клиент ${analytics.topCustomerName} уже принес ${formatAmount(
            analytics.topCustomerValue,
          )}.`
        : "Явного лидера по выручке пока нет.",
      inboxThreads.length > 0
        ? `В командных inbox-ах сейчас ${inboxThreads.length} активных диалогов.`
        : "Отдельные inbox-ы по каналам пока не нагружены сообщениями.",
      activeFollowUps > 0
        ? `В работе ${activeFollowUps} follow-up задач.`
        : "Очередь follow-up сейчас пустая.",
    ];
  }, [analytics, followUps, inboxSnapshot, inboxThreads.length]);

  const nearestFollowUps = useMemo(
    () =>
      [...followUps]
        .sort(
          (left, right) =>
            Number(left.done) - Number(right.done) ||
            new Date(left.dueAt).getTime() - new Date(right.dueAt).getTime(),
        )
        .slice(0, 5),
    [followUps],
  );

  const activeMeta = sectionMeta[resolvedSection];

  function handleInboxAction(item: InboxItem) {
    if (item.actionKind === "followup_done") {
      onToggleNapominka(item.id, true);
      return;
    }

    if (item.actionKind === "payment_received" && item.orderId) {
      onStatusChange(item.orderId, statusOptions[2]);
      return;
    }

    if (item.kind !== "ticket") return;

    const ticket = obrasheniya.find((current) => current.id === item.id);
    if (!ticket) return;

    if (item.actionKind === "ticket_in_progress") {
      onSaveObrashenie(
        ticket.id,
        ticketStatusOptions[1],
        ticket.priority,
        ticket.internalNote,
        "",
      );
      return;
    }

    if (item.actionKind === "ticket_resolved") {
      onSaveObrashenie(
        ticket.id,
        ticketStatusOptions[3],
        ticket.priority,
        ticket.internalNote,
        "",
      );
    }
  }

  function handleOpenInboxSource(item: InboxItem) {
    setMobileMenuOpen(false);

    if (item.kind === "ticket" && canUseSection(currentRole, "admin")) {
      setActiveSection("admin");
      onAdminFilterChange("query", item.orderId ?? item.customer ?? item.title);
      return;
    }

    if (item.kind === "followup" && canUseSection(currentRole, "integrations")) {
      setActiveSection("integrations");
      return;
    }

    setActiveSection("orders");
    onOrdersFilterChange("query", item.orderId ?? item.title);
  }

  return (
    <main className="min-h-screen px-3 py-3 md:px-4 md:py-4">
      <div className="mx-auto flex max-w-[1600px] gap-4">
        <aside className="panel-card hidden w-[288px] shrink-0 rounded-[30px] p-4 xl:block">
          <div className="panel-hero rounded-[24px] p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Senim Flow</p>
            <h2 className="mt-3 text-2xl font-semibold">Stage 10 / Team ops</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Панель теперь реально разделена по ролям: admin видит весь контур, manager работает
              с эскалациями и каналами, seller ведет свои продажи и диалоги.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/80">
              <span className="rounded-full border border-white/10 px-3 py-1">
                {roleLabel(currentRole)}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-1">Inbox</span>
              <span className="rounded-full border border-white/10 px-3 py-1">Support</span>
            </div>
          </div>

          <nav className="mt-4 grid gap-2">
            {visibleMenu.map((item) => (
              <button
                key={item.id}
                className={shellButtonClass(resolvedSection === item.id)}
                type="button"
                onClick={() => setActiveSection(item.id)}
              >
                <span className="mt-0.5 text-lg">{item.icon}</span>
                <span>
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span
                    className={`block text-xs ${
                      resolvedSection === item.id ? "text-white/65" : "text-[var(--muted)]"
                    }`}
                  >
                    {item.hint}
                  </span>
                </span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="panel-card mb-4 rounded-[28px] p-4 md:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <button
                  className="bubble-button theme-button-secondary inline-flex h-11 w-11 items-center justify-center rounded-2xl xl:hidden"
                  type="button"
                  onClick={() => setMobileMenuOpen((current) => !current)}
                >
                  Menu
                </button>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--muted)]">
                    Stage 10 / {activeMeta.title}
                  </p>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
                    {activeMeta.title}
                  </h1>
                  <p className="section-caption mt-2 max-w-3xl">{activeMeta.lead}</p>
                  <p className="section-caption mt-1 max-w-3xl">{activeMeta.helper}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="theme-pill">{inboxSnapshot.total} задач в очереди</span>
                <span className="theme-pill">{inboxThreads.length} активных диалогов</span>
                <span className="theme-pill">{formatAmount(analytics.pendingPaymentAmount)} ждёт оплаты</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
                  href="/api-docs"
                >
                  API docs
                </Link>
                <Link
                  className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
                  href="/client"
                >
                  Клиентский режим
                </Link>
                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 md:text-sm">
                  {roleLabel(currentRole)} · {user?.actorName}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--foreground)] md:text-sm">
                  {user?.email}
                </span>
                <button
                  className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
                  type="button"
                  onClick={() => void onLogout()}
                >
                  Выйти
                </button>
              </div>
            </div>

            {mobileMenuOpen ? (
              <div className="mt-4 grid gap-2 xl:hidden">
                {visibleMenu.map((item) => (
                  <button
                    key={item.id}
                    className={shellButtonClass(resolvedSection === item.id)}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                  >
                    <span className="mt-0.5 text-lg">{item.icon}</span>
                    <span>
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span
                        className={`block text-xs ${
                          resolvedSection === item.id ? "text-white/65" : "text-[var(--muted)]"
                        }`}
                      >
                        {item.hint}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}

            {isBootstrapping ? (
              <p className="mt-4 rounded-2xl bg-white/75 px-4 py-3 text-sm text-[var(--muted)]">
                Загружаем данные магазина из PostgreSQL...
              </p>
            ) : null}

            {isRefreshingLists ? (
              <p className="mt-4 rounded-2xl bg-sky-100 px-4 py-3 text-sm text-sky-900">
                Обновляем списки заказов и клиентов...
              </p>
            ) : null}

            {bootstrapError ? (
              <p className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
                {bootstrapError}
              </p>
            ) : null}

            {feedback ? (
              <p
                className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                  feedback.type === "success"
                    ? "bg-emerald-100 text-emerald-900"
                    : feedback.type === "error"
                      ? "bg-rose-100 text-rose-900"
                      : "bg-sky-100 text-sky-900"
                }`}
              >
                {feedback.message}
              </p>
            ) : null}
          </header>

          <section className="grid gap-4">
            {resolvedSection === "inbox" ? (
              <InboxSection
                snapshot={inboxSnapshot}
                pendingNapominkaId={pendingNapominkaId}
                pendingStatusOrderId={pendingStatusOrderId}
                pendingObrashenieId={pendingObrashenieId}
                onRunAction={handleInboxAction}
                onOpenSource={handleOpenInboxSource}
              />
            ) : null}

            {resolvedSection === "messages" ? (
              <MessagesSection
                threads={inboxThreads}
                currentRole={currentRole}
                pendingThreadId={pendingInboxId}
                intakeForm={intakeForm}
                isSubmittingIntake={isSubmittingIntake}
                onSendReply={onSendInboxReply}
                onUpdateThread={onUpdateInbox}
                onIntakeFormChange={onIntakeFormChange}
                onSubmitIntake={onSubmitIntake}
              />
            ) : null}

            {resolvedSection === "team" && canManageTeam(currentRole) ? (
              <TeamSection
                ownerName={user?.storeName ?? "Senim Flow"}
                ownerEmail={user?.email ?? ""}
                members={teamMembers}
                teamForm={teamForm}
                editingTeamMemberId={editingTeamMemberId}
                isSavingTeamMember={isSavingTeamMember}
                pendingDeleteTeamMemberId={pendingDeleteTeamMemberId}
                onTeamFormChange={onTeamFormChange}
                onSaveTeamMember={onSaveTeamMember}
                onStartEditTeamMember={onStartEditTeamMember}
                onCancelEditTeamMember={onCancelEditTeamMember}
                onDeleteTeamMember={onDeleteTeamMember}
              />
            ) : null}

            {resolvedSection === "overview" ? (
              <OverviewSection
                kpis={kpiCards}
                analytics={analytics}
                settingsForm={settingsForm}
                smartSignals={smartSignals}
                napominki={nearestFollowUps}
                canEditSettings={canManageSettings(currentRole)}
                isSavingSettings={isSavingSettings}
                onSettingsFormChange={onSettingsFormChange}
                onSaveSettings={onSaveSettings}
              />
            ) : null}

            {resolvedSection === "orders" ? (
              <OrdersSection
                customers={customers}
                orders={filteredOrders}
                orderForm={orderForm}
                filters={ordersFilters}
                editingOrderId={editingOrderId}
                isSavingOrder={isSavingOrder}
                pendingStatusOrderId={pendingStatusOrderId}
                pendingDeleteOrderId={pendingDeleteOrderId}
                onOrderFormChange={onOrderFormChange}
                onFilterChange={onOrdersFilterChange}
                onCreateOrder={onCreateOrder}
                onStartEdit={onStartEditOrder}
                onCancelEdit={onCancelEditOrder}
                onDeleteOrder={onDeleteOrder}
                onStatusChange={onStatusChange}
              />
            ) : null}

            {resolvedSection === "customers" ? (
              <CustomersSection
                customerForm={customerForm}
                customerCount={customers.length}
                customerSummaries={filteredCustomers}
                filters={customersFilters}
                canDeleteCustomers={canDeleteCustomers(currentRole)}
                editingCustomerId={editingCustomerId}
                selectedCustomer={activeCustomer}
                selectedCustomerOrders={activeCustomerOrders}
                selectedCustomerKasaniya={activeCustomerKasaniya}
                kasanieForm={kasanieForm}
                isSavingCustomer={isSavingCustomer}
                isSavingKasanie={isSavingKasanie}
                pendingDeleteCustomerId={pendingDeleteCustomerId}
                onCustomerFormChange={onCustomerFormChange}
                onKasanieFormChange={onKasanieFormChange}
                onFilterChange={onCustomersFilterChange}
                onSaveCustomer={onSaveCustomer}
                onSaveKasanie={onSaveKasanie}
                onSelectCustomer={onSelectCustomer}
                onStartEditCustomer={onStartEditCustomer}
                onCancelEditCustomer={onCancelEditCustomer}
                onDeleteCustomer={onDeleteCustomer}
              />
            ) : null}

            {resolvedSection === "trust" ? <TrustSection /> : null}

            {resolvedSection === "integrations" ? (
              <IntegrationsSection
                integrations={integrations}
                followUps={followUps}
                customers={customers}
                napominkaForm={napominkaForm}
                isSavingNapominka={isSavingNapominka}
                pendingNapominkaId={pendingNapominkaId}
                pendingIntegraciyaId={pendingIntegraciyaId}
                onNapominkaFormChange={onNapominkaFormChange}
                onSaveNapominka={onSaveNapominka}
                onToggleNapominka={onToggleNapominka}
                onToggleIntegraciya={onToggleIntegraciya}
              />
            ) : null}

            {resolvedSection === "admin" ? (
              <AdminSection
                obrasheniya={obrasheniya}
                filters={adminFilters}
                pendingObrashenieId={pendingObrashenieId}
                onFilterChange={onAdminFilterChange}
                onSaveObrashenie={onSaveObrashenie}
              />
            ) : null}
          </section>

          <nav className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:hidden">
            {visibleMenu.map((item) => (
              <button
                key={item.id}
                className={`rounded-2xl px-2 py-3 text-center text-xs font-semibold transition ${
                  resolvedSection === item.id
                    ? "bg-[#132622] text-white"
                    : "border border-[var(--line)] bg-white/80 text-[var(--foreground)]"
                }`}
                type="button"
                onClick={() => setActiveSection(item.id)}
              >
                <span className="block text-base">{item.icon}</span>
                <span className="mt-1 block">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
