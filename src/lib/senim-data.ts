export type OrderStatus =
  | "Новый"
  | "Ожидает оплату"
  | "Оплачен"
  | "В доставке"
  | "Завершен"
  | "Возврат";

export type Channel = "Instagram" | "WhatsApp" | "Kaspi" | "Telegram";
export type UserRole = "ADMIN" | "MANAGER" | "SELLER";
export type SessionUserProfile = {
  id: string;
  actorId: string;
  actorName: string;
  actorType: "user" | "team";
  email: string;
  storeName: string;
  role: UserRole;
  profitMarginPercent: number;
  monthlyProfitGoal: number;
};

export type TeamMemberProfile = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type AuditLogScope =
  | "orders"
  | "customers"
  | "team"
  | "support"
  | "inbox"
  | "settings"
  | "followups"
  | "touchpoints"
  | "integrations";

export type AuditLogAction =
  | "created"
  | "updated"
  | "deleted"
  | "replied"
  | "changed_status"
  | "enabled"
  | "disabled"
  | "completed"
  | "intake";

export type AuditLogEntry = {
  id: string;
  scope: AuditLogScope;
  action: AuditLogAction;
  entityType: string;
  entityId?: string;
  entityLabel?: string;
  summary: string;
  actorName: string;
  actorRole?: UserRole;
  actorType: "user" | "team" | "system";
  createdAt: string;
};

export type Risk = "Низкий" | "Средний" | "Высокий";

export type CustomerSegment = "Новый" | "Теплый" | "Постоянный" | "Оптовый";

export type KasanieDirection = "incoming" | "outgoing";
export type TicketStatus = "Новое" | "В работе" | "Ждет клиента" | "Решено";
export type TicketPriority = "Низкий" | "Средний" | "Высокий";
export type TicketReplyAuthor = "admin" | "client" | "system";
export type InboxThreadStatus = "OPEN" | "WAITING_CLIENT" | "CLOSED";
export type InboxMessageAuthorType = "CLIENT" | "TEAM" | "SYSTEM";
export type InboxKind = "ticket" | "followup" | "payment" | "return";
export type InboxPriority = "high" | "medium" | "low";
export type InboxActionKind =
  | "ticket_in_progress"
  | "ticket_resolved"
  | "followup_done"
  | "payment_received";

export type Napominka = {
  id: string;
  title: string;
  note: string;
  kanal: Channel;
  dueAt: string;
  done: boolean;
  customerId?: string;
  customer?: string;
  orderId?: string;
  order?: string;
};

export type Integraciya = {
  id: string;
  kod: string;
  title: string;
  kanal: Channel;
  status: string;
  accountLabel: string;
  webhookPath: string;
  note: string;
  isEnabled: boolean;
  lastSyncAt?: string;
};

export type Kasanie = {
  id: string;
  title: string;
  note: string;
  kanal: Channel;
  customerId: string;
  customer?: string;
  orderId?: string;
  order?: string;
  direction: KasanieDirection;
  source: string;
  createdAt: string;
};

export type Obrashenie = {
  id: string;
  publicId: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  source: string;
  internalNote: string;
  customerId?: string;
  customer?: string;
  orderId?: string;
  order?: string;
  createdAt: string;
  resolvedAt?: string;
  replies: TicketReply[];
};

export type TicketReply = {
  id: string;
  authorType: TicketReplyAuthor;
  message: string;
  createdAt: string;
};

export type InboxMessage = {
  id: string;
  authorType: InboxMessageAuthorType;
  authorName: string;
  body: string;
  createdAt: string;
};

export type InboxThread = {
  id: string;
  subject: string;
  preview: string;
  status: InboxThreadStatus;
  assignedRole: UserRole;
  source: string;
  priority: TicketPriority;
  unreadCount: number;
  channel: Channel;
  customerId?: string;
  customer?: string;
  orderId?: string;
  order?: string;
  lastMessageAt: string;
  messages: InboxMessage[];
};

export type InboxIntakeFormState = {
  channel: Channel;
  customerName: string;
  customerPhone: string;
  orderId: string;
  message: string;
  source: string;
  assignedRole: UserRole;
};

export type InboxItem = {
  id: string;
  kind: InboxKind;
  priority: InboxPriority;
  title: string;
  subtitle: string;
  statusLabel: string;
  customer?: string;
  orderId?: string;
  amount?: number;
  createdAt?: string;
  note?: string;
  actionLabel?: string;
  actionKind?: InboxActionKind;
};

export type InboxSnapshot = {
  total: number;
  high: number;
  overdue: number;
  tickets: number;
  items: InboxItem[];
};

export type Order = {
  id: string;
  customerId?: string;
  customer: string;
  channel: Channel;
  item: string;
  amount: number;
  status: OrderStatus;
  shipping: string;
  risk: Risk;
  note: string;
  createdAt?: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  source: Channel;
  preferredContact: Channel;
  city: string;
  segment: CustomerSegment;
  vip: boolean;
  tags: string[];
  note: string;
  createdAt?: string;
};

export type OrderFormState = {
  customer: string;
  channel: Channel;
  item: string;
  amount: string;
  status: OrderStatus;
  note: string;
};

export type CustomerFormState = {
  name: string;
  phone: string;
  source: Channel;
  preferredContact: Channel;
  city: string;
  segment: CustomerSegment;
  vip: boolean;
  tags: string;
  note: string;
};

export type TeamMemberFormState = {
  name: string;
  email: string;
  role: Exclude<UserRole, "ADMIN">;
  password: string;
};

export type NapominkaFormState = {
  title: string;
  note: string;
  kanal: Channel;
  dueAt: string;
  customerId: string;
};

export type KasanieFormState = {
  title: string;
  note: string;
  kanal: Channel;
  direction: KasanieDirection;
  customerId: string;
};

export type OrdersFilterState = {
  query: string;
  status: "Все" | OrderStatus;
  channel: "Все" | Channel;
  sort: "newest" | "oldest" | "amount_desc" | "amount_asc";
};

export type CustomersFilterState = {
  query: string;
  source: "Все" | Channel;
  sort: "newest" | "oldest" | "value_desc" | "value_asc";
};

export type AppSection =
  | "inbox"
  | "messages"
  | "team"
  | "activity"
  | "overview"
  | "orders"
  | "customers"
  | "trust"
  | "integrations"
  | "admin";

export type AdminFiltersState = {
  status: "Все" | TicketStatus;
  priority: "Все" | TicketPriority;
  query: string;
};

export type AnalyticsSnapshot = {
  totalOrders: number;
  totalRevenue: number;
  realizedRevenue: number;
  estimatedProfit: number;
  averageOrderValue: number;
  activeCustomers: number;
  vipCustomers: number;
  highRiskOrders: number;
  pendingPaymentAmount: number;
  repeatCustomers: number;
  topChannel: Channel | "Нет данных";
  topCustomerName: string;
  topCustomerValue: number;
  profitMarginPercent: number;
  monthlyProfitGoal: number;
  goalProgress: number;
  senimScore: number;
};

export const initialOrders: Order[] = [
  {
    id: "SF-1042",
    customer: "Aruzhan S.",
    channel: "Instagram",
    item: "Льняной комплект / Sand",
    amount: 48000,
    status: "Оплачен",
    shipping: "Готов к отправке",
    risk: "Низкий",
    note: "Клиент попросил предупредить перед передачей курьеру.",
  },
  {
    id: "SF-1041",
    customer: "Miras K.",
    channel: "WhatsApp",
    item: "Детская куртка / Navy",
    amount: 31500,
    status: "Ожидает оплату",
    shipping: "Ждет оплату",
    risk: "Средний",
    note: "Нужно мягко дожать оплату до вечера.",
  },
  {
    id: "SF-1038",
    customer: "Dana T.",
    channel: "Kaspi",
    item: "Набор сывороток",
    amount: 22900,
    status: "В доставке",
    shipping: "В пути",
    risk: "Низкий",
    note: "",
  },
  {
    id: "SF-1037",
    customer: "Aidar B.",
    channel: "Telegram",
    item: "Чехол для телефона / Black",
    amount: 11000,
    status: "Возврат",
    shipping: "Пауза",
    risk: "Высокий",
    note: "Открыт спор по возврату, ждем финальный ответ клиента.",
  },
];

export const initialCustomers: Customer[] = [
  {
    id: "CU-201",
    name: "Aruzhan S.",
    phone: "+7 777 120 88 41",
    source: "Instagram",
    preferredContact: "Instagram",
    city: "Алматы",
    segment: "Постоянный",
    vip: true,
    tags: ["repeat", "fast-response"],
    note: "Пишет быстро, любит подтверждение заказа в Direct.",
  },
  {
    id: "CU-202",
    name: "Miras K.",
    phone: "+7 705 443 19 20",
    source: "WhatsApp",
    preferredContact: "WhatsApp",
    city: "Астана",
    segment: "Теплый",
    vip: false,
    tags: ["home-delivery"],
    note: "Чаще всего оформляет доставку домой.",
  },
  {
    id: "CU-203",
    name: "Dana T.",
    phone: "+7 701 994 50 15",
    source: "Kaspi",
    preferredContact: "Kaspi",
    city: "Шымкент",
    segment: "Постоянный",
    vip: false,
    tags: ["promo-lover"],
    note: "Берет наборы, реагирует на акции.",
  },
];

export const tasks = [
  "Ответить на 4 неоплаченных заказа из WhatsApp старше 2 часов",
  "Подтвердить адрес доставки для заказа SF-1041",
  "Проверить спор по возврату для Telegram-заказа SF-1037",
  "Предложить продавцу завершить чек-лист Senim Verified",
];

export const integrations = [
  { name: "Instagram Direct", status: "Первая волна" },
  { name: "WhatsApp Business", status: "Первая волна" },
  { name: "Импорт заказов Kaspi", status: "Сначала вручную" },
  { name: "Платежи и логистика", status: "Вторая волна" },
];

export const initialIntegracii: Integraciya[] = [
  {
    id: "INT-1",
    kod: "instagram-direct",
    title: "Instagram Direct",
    kanal: "Instagram",
    status: "Подготовка",
    accountLabel: "",
    webhookPath: "/api/webhooks/instagram",
    note: "Подключим inbox и авторазбор заявок.",
    isEnabled: false,
  },
  {
    id: "INT-2",
    kod: "whatsapp-business",
    title: "WhatsApp Business",
    kanal: "WhatsApp",
    status: "Готово к подключению",
    accountLabel: "",
    webhookPath: "/api/webhooks/whatsapp",
    note: "Основной канал для быстрых follow-up сценариев.",
    isEnabled: false,
  },
  {
    id: "INT-3",
    kod: "kaspi-import",
    title: "Импорт Kaspi",
    kanal: "Kaspi",
    status: "Ручной импорт",
    accountLabel: "",
    webhookPath: "/api/imports/kaspi",
    note: "Первый этап через ручную загрузку данных.",
    isEnabled: false,
  },
];

export const initialNapominki: Napominka[] = [
  {
    id: "REM-1",
    title: "Дожать оплату по куртке Navy",
    note: "Напомнить клиенту в WhatsApp про резерв заказа.",
    kanal: "WhatsApp",
    dueAt: new Date().toISOString(),
    done: false,
    customer: "Miras K.",
  },
];

export const initialKasaniya: Kasanie[] = [
  {
    id: "KAS-1",
    title: "Подтверждение оплаты в WhatsApp",
    note: "Клиент попросил напомнить вечером и уточнил удобное окно доставки.",
    kanal: "WhatsApp",
    customerId: "CU-202",
    customer: "Miras K.",
    direction: "outgoing",
    source: "manual",
    createdAt: new Date().toISOString(),
  },
];

export const initialObrasheniya: Obrashenie[] = [
  {
    id: "SUP-1",
    publicId: "REQ-1001",
    subject: "Не вижу статус доставки",
    message: "Клиент пишет, что после оплаты не обновился статус и нужна проверка вручную.",
    status: "Новое",
    priority: "Средний",
    contactName: "Miras K.",
    contactPhone: "+7 705 443 19 20",
    contactEmail: "",
    source: "client_portal",
    internalNote: "",
    createdAt: new Date().toISOString(),
    replies: [],
  },
];

export const ticketStatusOptions: TicketStatus[] = [
  "Новое",
  "В работе",
  "Ждет клиента",
  "Решено",
];

export const ticketPriorityOptions: TicketPriority[] = [
  "Низкий",
  "Средний",
  "Высокий",
];

export const statusOptions: OrderStatus[] = [
  "Новый",
  "Ожидает оплату",
  "Оплачен",
  "В доставке",
  "Завершен",
  "Возврат",
];

export const channelOptions: Channel[] = [
  "Instagram",
  "WhatsApp",
  "Kaspi",
  "Telegram",
];

export const customerSegmentOptions: CustomerSegment[] = [
  "Новый",
  "Теплый",
  "Постоянный",
  "Оптовый",
];

export function formatAmount(amount: number) {
  return `${amount.toLocaleString("ru-RU")} KZT`;
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function getShippingFromStatus(status: OrderStatus) {
  switch (status) {
    case "Новый":
      return "Новый заказ";
    case "Ожидает оплату":
      return "Ждет оплату";
    case "Оплачен":
      return "Готов к отправке";
    case "В доставке":
      return "В пути";
    case "Завершен":
      return "Доставлен";
    case "Возврат":
      return "Пауза";
  }
}

export function getRiskFromStatus(status: OrderStatus): Risk {
  switch (status) {
    case "Возврат":
      return "Высокий";
    case "Ожидает оплату":
      return "Средний";
    default:
      return "Низкий";
  }
}

export function mapRiskTone(risk: Risk): "good" | "warn" | "bad" {
  if (risk === "Низкий") return "good";
  if (risk === "Средний") return "warn";
  return "bad";
}

export function formatDate(value?: string) {
  if (!value) return "Без даты";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Без даты";
  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(value?: string) {
  if (!value) return "Без даты";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Без даты";
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildAnalyticsSnapshot(params: {
  orders: Order[];
  customers: Customer[];
  profitMarginPercent: number;
  monthlyProfitGoal: number;
}) {
  const { orders, customers, profitMarginPercent, monthlyProfitGoal } = params;

  const totalRevenue = orders.reduce((summa, zakaz) => summa + zakaz.amount, 0);
  const realizedRevenue = orders
    .filter((zakaz) => ["Оплачен", "В доставке", "Завершен"].includes(zakaz.status))
    .reduce((summa, zakaz) => summa + zakaz.amount, 0);
  const estimatedProfit = Math.round((realizedRevenue * profitMarginPercent) / 100);
  const averageOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const pendingPaymentAmount = orders
    .filter((zakaz) => zakaz.status === "Ожидает оплату")
    .reduce((summa, zakaz) => summa + zakaz.amount, 0);
  const highRiskOrders = orders.filter((zakaz) => zakaz.risk === "Высокий").length;
  const customerSpend = new Map<string, { total: number; orders: number; channel: Channel }>();
  const channelRevenue = new Map<Channel, number>();

  orders.forEach((zakaz) => {
    const tekushiiKlient = customerSpend.get(zakaz.customer) ?? {
      total: 0,
      orders: 0,
      channel: zakaz.channel,
    };
    tekushiiKlient.total += zakaz.amount;
    tekushiiKlient.orders += 1;
    tekushiiKlient.channel = zakaz.channel;
    customerSpend.set(zakaz.customer, tekushiiKlient);

    channelRevenue.set(zakaz.channel, (channelRevenue.get(zakaz.channel) ?? 0) + zakaz.amount);
  });

  const topCustomerEntry = [...customerSpend.entries()].sort((left, right) => {
    return right[1].total - left[1].total;
  })[0];

  const topChannelEntry = [...channelRevenue.entries()].sort((left, right) => {
    return right[1] - left[1];
  })[0];

  const repeatCustomers = [...customerSpend.values()].filter((item) => item.orders > 1).length;
  const activeCustomers = [...customerSpend.values()].length;
  const vipCustomers = customers.filter((klient) => klient.vip).length;
  const returnedOrders = orders.filter((zakaz) => zakaz.status === "Возврат").length;

  const senimScore = Math.max(
    58,
    Math.min(99, 88 - highRiskOrders * 8 - returnedOrders * 4 + Math.min(vipCustomers, 4) * 2),
  );

  return {
    totalOrders: orders.length,
    totalRevenue,
    realizedRevenue,
    estimatedProfit,
    averageOrderValue,
    activeCustomers,
    vipCustomers,
    highRiskOrders,
    pendingPaymentAmount,
    repeatCustomers,
    topChannel: topChannelEntry?.[0] ?? "Нет данных",
    topCustomerName: topCustomerEntry?.[0] ?? "Пока нет лидера",
    topCustomerValue: topCustomerEntry?.[1].total ?? 0,
    profitMarginPercent,
    monthlyProfitGoal,
    goalProgress:
      monthlyProfitGoal > 0 ? Math.min(100, (estimatedProfit / monthlyProfitGoal) * 100) : 0,
    senimScore,
  };
}
