"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
  AuditLogEntry,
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
import { ActivitySection } from "./activity-section";
import { CustomersSection } from "./customers-section";
import { FocusDrawer, type FocusTarget } from "./focus-drawer";
import { InboxSection } from "./inbox-section";
import { IntegrationsSection } from "./integrations-section";
import { MessagesSection } from "./messages-section";
import { OrdersSection } from "./orders-section";
import {
  OverviewSection,
  type ControlActionCard,
  type OperationsPulseCard,
} from "./overview-section";
import { TeamSection } from "./team-section";
import { ToastStack, type ToastItem } from "./toast-stack";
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
  { id: "activity", label: "Активность", hint: "Audit и история", icon: "◕" },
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
  activity: {
    title: "Лента активности",
    lead: "Все серверные действия команды и системы в одном живом потоке: клиенты, заказы, inbox, support и настройки.",
    helper: "Этот раздел нужен, чтобы видеть кто, когда и что поменял в магазине, без ручного поиска по базе и API.",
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
  auditLogs: AuditLogEntry[];
  newActivityCount: number;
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
  isRefreshingActivity: boolean;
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
  onRefreshActivity: () => void;
  onMarkActivitySeen: () => void;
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
  auditLogs,
  newActivityCount,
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
  isRefreshingActivity,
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
  onRefreshActivity,
  onMarkActivitySeen,
  onLogout,
}: AppShellProps) {
  const [activeSection, setActiveSection] = useState<AppSection>("inbox");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const [tekusheeVremya, setTekusheeVremya] = useState(() => Date.now());

  const currentRole = user?.role ?? "ADMIN";
  const visibleMenu = useMemo(
    () => menuItems.filter((item) => canUseSection(currentRole, item.id)),
    [currentRole],
  );
  const resolvedSection = visibleMenu.some((item) => item.id === activeSection)
    ? activeSection
    : (visibleMenu[0]?.id ?? "overview");

  useEffect(() => {
    if (resolvedSection === "activity" && newActivityCount > 0) {
      onMarkActivitySeen();
    }
  }, [newActivityCount, onMarkActivitySeen, resolvedSection]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setTekusheeVremya(Date.now()), 60000);
    return () => window.clearInterval(intervalId);
  }, []);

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

  const focusedOrder = useMemo(() => {
    if (focusTarget?.kind !== "order") return null;
    return orders.find((order) => order.id === focusTarget.id) ?? null;
  }, [focusTarget, orders]);

  const focusedOrderCustomer = useMemo(() => {
    if (!focusedOrder) return null;
    return (
      customerSummaries.find(
        (customer) =>
          customer.id === focusedOrder.customerId || customer.name === focusedOrder.customer,
      ) ?? null
    );
  }, [customerSummaries, focusedOrder]);

  const focusedOrderTickets = useMemo(() => {
    if (!focusedOrder) return [];
    return obrasheniya.filter(
      (ticket) => ticket.orderId === focusedOrder.id || ticket.order === focusedOrder.id,
    );
  }, [focusedOrder, obrasheniya]);

  const focusedCustomer = useMemo(() => {
    if (focusTarget?.kind !== "customer") return null;
    return customerSummaries.find((customer) => customer.id === focusTarget.id) ?? null;
  }, [customerSummaries, focusTarget]);

  const focusedCustomerOrders = useMemo(() => {
    if (!focusedCustomer) return [];
    return orders
      .filter(
        (order) =>
          order.customerId === focusedCustomer.id || order.customer === focusedCustomer.name,
      )
      .sort(
        (left, right) =>
          new Date(right.createdAt ?? 0).getTime() - new Date(left.createdAt ?? 0).getTime(),
      );
  }, [focusedCustomer, orders]);

  const focusedCustomerKasaniya = useMemo(() => {
    if (!focusedCustomer) return [];
    return kasaniya.filter((item) => item.customerId === focusedCustomer.id);
  }, [focusedCustomer, kasaniya]);

  const focusedCustomerTickets = useMemo(() => {
    if (!focusedCustomer) return [];
    return obrasheniya.filter(
      (ticket) =>
        ticket.customerId === focusedCustomer.id || ticket.customer === focusedCustomer.name,
    );
  }, [focusedCustomer, obrasheniya]);

  const focusedTicket = useMemo(() => {
    if (focusTarget?.kind !== "ticket") return null;
    return obrasheniya.find((ticket) => ticket.id === focusTarget.id) ?? null;
  }, [focusTarget, obrasheniya]);

  const focusedTicketOrder = useMemo(() => {
    if (!focusedTicket) return null;
    return (
      orders.find(
        (order) => order.id === focusedTicket.orderId || order.id === focusedTicket.order,
      ) ?? null
    );
  }, [focusedTicket, orders]);

  const focusedTicketCustomer = useMemo(() => {
    if (!focusedTicket) return null;
    return (
      customerSummaries.find(
        (customer) =>
          customer.id === focusedTicket.customerId || customer.name === focusedTicket.customer,
      ) ?? null
    );
  }, [customerSummaries, focusedTicket]);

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

  const operationsPulse = useMemo<OperationsPulseCard[]>(() => {
    const unreadInbox = inboxThreads.reduce((sum, thread) => sum + thread.unreadCount, 0);
    const overdueFollowUps = followUps.filter(
      (item) => !item.done && new Date(item.dueAt).getTime() < tekusheeVremya,
    ).length;
    const activeTickets = obrasheniya.filter((item) => item.status !== "Решено").length;
    const waitingClient = obrasheniya.filter((item) => item.status === "Ждет клиента").length;
    const managerInbox = inboxThreads.filter(
      (thread) => thread.assignedRole === "MANAGER" && thread.status !== "CLOSED",
    ).length;

    return [
      {
        label: "Непрочитанные inbox",
        value: String(unreadInbox),
        hint:
          unreadInbox > 0
            ? "Команда еще не разобрала часть входящих диалогов."
            : "Входящие прочитаны и не висят без внимания.",
        tone: unreadInbox === 0 ? "good" : unreadInbox >= 5 ? "bad" : "warn",
      },
      {
        label: "Просроченные follow-up",
        value: String(overdueFollowUps),
        hint:
          overdueFollowUps > 0
            ? "Есть задачи по клиентам, которые уже просрочены."
            : "По follow-up сейчас нет просроченных действий.",
        tone: overdueFollowUps === 0 ? "good" : overdueFollowUps >= 3 ? "bad" : "warn",
      },
      {
        label: "Открытые тикеты",
        value: String(activeTickets),
        hint:
          activeTickets > 0
            ? "Support desk держит часть кейсов незакрытыми."
            : "Очередь тикетов полностью закрыта.",
        tone: activeTickets === 0 ? "good" : activeTickets >= 4 ? "warn" : "neutral",
      },
      {
        label: "Нагрузка manager",
        value: String(managerInbox + waitingClient),
        hint:
          managerInbox + waitingClient > 0
            ? "Эскалации и ожидание клиента уже влияют на управленческий ритм."
            : "У manager сейчас чистый контур без перегруза.",
        tone:
          managerInbox + waitingClient === 0
            ? "good"
            : managerInbox + waitingClient >= 4
              ? "bad"
              : "warn",
      },
    ];
  }, [followUps, inboxThreads, obrasheniya, tekusheeVremya]);

  const managerNotes = useMemo(() => {
    const sellerCount = teamMembers.filter((member) => member.role === "SELLER").length;
    const managerCount = teamMembers.filter((member) => member.role === "MANAGER").length;
    const highPriorityTickets = obrasheniya.filter((item) => item.priority === "Высокий").length;

    return [
      sellerCount > 0
        ? `В команде ${sellerCount} seller и ${managerCount} manager — уже можно делить диалоги и эскалации без общего хаоса.`
        : "Команда еще небольшая: пока founder тянет большую часть операционного контура на себе.",
      highPriorityTickets > 0
        ? `Сейчас ${highPriorityTickets} кейсов высокого приоритета. Их лучше держать у manager или admin, а не в общей очереди seller.`
        : "Высокоприоритетные кейсы не давят на команду — можно спокойно дожимать продажи и follow-up.",
      analytics.pendingPaymentAmount > 0
        ? `Подвисшие оплаты на ${formatAmount(analytics.pendingPaymentAmount)} — это самый быстрый денежный рычаг прямо сейчас.`
        : "По оплатам кассовый контур чистый: ближайший рост лучше искать через повторные продажи и качество входящих.",
    ];
  }, [analytics.pendingPaymentAmount, obrasheniya, teamMembers]);

  const toastItems = useMemo<ToastItem[]>(() => {
    const items: ToastItem[] = [];

    if (feedback) {
      items.push({
        id: `feedback-${feedback.type}-${feedback.message}`,
        tone: feedback.type,
        title:
          feedback.type === "success"
            ? "Изменение сохранено"
            : feedback.type === "error"
              ? "Нужно внимание"
              : "Статус системы",
        message: feedback.message,
      });
    }

    if (bootstrapError) {
      items.push({
        id: `bootstrap-${bootstrapError}`,
        tone: "error",
        title: "Проблема с загрузкой",
        message: bootstrapError,
      });
    }

    return items;
  }, [bootstrapError, feedback]);

  const activeMeta = sectionMeta[resolvedSection];

  const controlActions = useMemo<ControlActionCard[]>(
    () => [
      {
        label: "Дожать оплаты",
        hint: `Открыть заказы со статусом "Ожидает оплату" и быстрее вытащить ${formatAmount(analytics.pendingPaymentAmount)} из подвисших денег.`,
        action: () => {
          setActiveSection("orders");
          onOrdersFilterChange("status", "Ожидает оплату");
          onOrdersFilterChange("query", "");
        },
      },
      {
        label: "Разобрать эскалации",
        hint: "Перейти в admin desk и сфокусироваться на тикетах высокого приоритета и ожидании клиента.",
        action: () => {
          setActiveSection("admin");
          onAdminFilterChange("priority", "Высокий");
          onAdminFilterChange("status", "Все");
          onAdminFilterChange("query", "");
        },
      },
      {
        label: "Проверить inbox команды",
        hint: "Открыть командные диалоги и быстро увидеть, где у seller или manager копятся непрочитанные сообщения.",
        action: () => {
          setActiveSection("messages");
        },
      },
      {
        label: "Вернуться к activity",
        hint: "Посмотреть последние системные изменения, чтобы за минуту понять, что реально двигалось в продукте и команде.",
        action: () => {
          setActiveSection("activity");
        },
      },
    ],
    [analytics.pendingPaymentAmount, onAdminFilterChange, onOrdersFilterChange],
  );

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
      handleFocusTicket(item.id);
      return;
    }

    if (item.kind === "followup" && canUseSection(currentRole, "integrations")) {
      setActiveSection("integrations");
      setFocusTarget(null);
      return;
    }

    if (item.orderId) {
      handleFocusOrder(item.orderId);
      return;
    }

    setActiveSection("orders");
    setFocusTarget(null);
    onOrdersFilterChange("query", item.title);
  }

  function handleFocusOrder(orderId: string) {
    setMobileMenuOpen(false);
    setActiveSection("orders");
    onOrdersFilterChange("query", orderId);
    setFocusTarget({ kind: "order", id: orderId });
  }

  function handleFocusCustomer(customerId: string) {
    setMobileMenuOpen(false);
    setActiveSection("customers");
    onSelectCustomer(customerId);
    setFocusTarget({ kind: "customer", id: customerId });
  }

  function handleFocusTicket(ticketId: string) {
    const ticket = obrasheniya.find((current) => current.id === ticketId);
    setMobileMenuOpen(false);
    setActiveSection("admin");
    onAdminFilterChange("query", ticket?.publicId ?? ticket?.subject ?? "");
    setFocusTarget({ kind: "ticket", id: ticketId });
  }

  // Left temporarily as a compatibility fallback while the new focus navigation settles.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function handleOpenActivityLog(log: AuditLogEntry) {
    if (log.scope === "orders") {
      setActiveSection("orders");
      onOrdersFilterChange("status", "Все");
      onOrdersFilterChange("query", log.entityLabel ?? log.summary);
      return;
    }

    if (log.scope === "customers") {
      setActiveSection("customers");
      if (log.entityId) {
        onSelectCustomer(log.entityId);
      } else {
        onCustomersFilterChange("query", log.entityLabel ?? log.summary);
      }
      return;
    }

    if (log.scope === "touchpoints") {
      setActiveSection("customers");
      onCustomersFilterChange("query", log.entityLabel ?? log.summary);
      return;
    }

    if (log.scope === "support") {
      setActiveSection("admin");
      onAdminFilterChange("query", log.entityLabel ?? log.summary);
      onAdminFilterChange("status", "Все");
      return;
    }

    if (log.scope === "inbox") {
      setActiveSection("messages");
      return;
    }

    if (log.scope === "team") {
      setActiveSection("team");
      return;
    }

    if (log.scope === "followups" || log.scope === "integrations") {
      setActiveSection("integrations");
      return;
    }

    if (log.scope === "settings") {
      setActiveSection("overview");
      return;
    }

    setActiveSection("activity");
  }

  function handleOpenFocusLog(log: AuditLogEntry) {
    if (log.scope === "orders") {
      handleFocusOrder(log.entityLabel ?? log.summary);
      return;
    }

    if (log.scope === "customers" || log.scope === "touchpoints") {
      if (log.entityId) {
        handleFocusCustomer(log.entityId);
      } else {
        setActiveSection("customers");
        setFocusTarget(null);
        onCustomersFilterChange("query", log.entityLabel ?? log.summary);
      }
      return;
    }

    if (log.scope === "support") {
      if (log.entityId) {
        handleFocusTicket(log.entityId);
      } else {
        setActiveSection("admin");
        setFocusTarget(null);
        onAdminFilterChange("query", log.entityLabel ?? log.summary);
      }
      return;
    }

    if (log.scope === "inbox") {
      setActiveSection("messages");
      setFocusTarget(null);
      return;
    }

    if (log.scope === "team") {
      setActiveSection("team");
      setFocusTarget(null);
      return;
    }

    if (log.scope === "followups" || log.scope === "integrations") {
      setActiveSection("integrations");
      setFocusTarget(null);
      return;
    }

    if (log.scope === "settings") {
      setActiveSection("overview");
      setFocusTarget(null);
      return;
    }

    setActiveSection("activity");
    setFocusTarget(null);
  }

  return (
    <main className="min-h-screen px-3 py-3 md:px-4 md:py-4">
      <ToastStack items={toastItems} />
      <FocusDrawer
        focus={focusTarget}
        focusedOrder={focusedOrder}
        focusedOrderCustomer={focusedOrderCustomer}
        focusedOrderTickets={focusedOrderTickets}
        focusedCustomer={focusedCustomer}
        focusedCustomerOrders={focusedCustomerOrders}
        focusedCustomerKasaniya={focusedCustomerKasaniya}
        focusedCustomerTickets={focusedCustomerTickets}
        focusedTicket={focusedTicket}
        focusedTicketOrder={focusedTicketOrder}
        focusedTicketCustomer={focusedTicketCustomer}
        onClose={() => setFocusTarget(null)}
        onFocusOrder={handleFocusOrder}
        onFocusCustomer={handleFocusCustomer}
        onFocusTicket={handleFocusTicket}
      />
      <div className="mx-auto flex max-w-[1600px] gap-4">
        <aside className="panel-card hidden w-[288px] shrink-0 rounded-[30px] p-4 xl:block">
          <div className="panel-hero rounded-[24px] p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Senim Flow</p>
            <h2 className="mt-3 text-2xl font-semibold">Stage 15 / Real integrations</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Панель уже не только разделена по ролям: теперь у команды есть живая история
              действий по заказам, клиентам, inbox и support прямо внутри продукта.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/80">
              <span className="rounded-full border border-white/10 px-3 py-1">
                {roleLabel(currentRole)}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-1">Inbox</span>
              <span className="rounded-full border border-white/10 px-3 py-1">Support</span>
              <span className="rounded-full border border-white/10 px-3 py-1">Audit</span>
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
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                    <span>{item.label}</span>
                    {item.id === "activity" && newActivityCount > 0 ? (
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                        +{newActivityCount}
                      </span>
                    ) : null}
                  </span>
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
                    Stage 15 / {activeMeta.title}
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
                <span className="theme-pill">{auditLogs.length} событий в ленте</span>
                {newActivityCount > 0 ? (
                  <span className="theme-pill bg-emerald-100 text-emerald-900">
                    {newActivityCount} новых событий
                  </span>
                ) : null}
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
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
                Данные загружены не полностью. Проверь toast-центр справа сверху и состояние БД.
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

            {resolvedSection === "activity" ? (
              <ActivitySection
                auditLogs={auditLogs}
                isRefreshingActivity={isRefreshingActivity}
                onRefreshActivity={onRefreshActivity}
                onOpenLog={handleOpenFocusLog}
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
                operationsPulse={operationsPulse}
                managerNotes={managerNotes}
                controlActions={controlActions}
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
                onFocusOrder={handleFocusOrder}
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
                onFocusCustomer={handleFocusCustomer}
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
                onFocusTicket={handleFocusTicket}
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
                {item.id === "activity" && newActivityCount > 0 ? (
                  <span className="mt-1 inline-flex rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                    +{newActivityCount}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
