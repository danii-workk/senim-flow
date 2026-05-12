import {
  AuditLogEntry,
  AnalyticsSnapshot,
  Customer,
  InboxThread,
  InboxIntakeFormState,
  Integraciya,
  Kasanie,
  Napominka,
  Obrashenie,
  Order,
  SessionUserProfile,
  TeamMemberProfile,
} from "@/lib/senim-data";

export type BootstrapResponse = {
  user: SessionUserProfile;
  customers: Customer[];
  orders: Order[];
  analytics: AnalyticsSnapshot;
  integracii: Integraciya[];
  napominki: Napominka[];
  kasaniya: Kasanie[];
  obrasheniya: Obrashenie[];
  inboxThreads: InboxThread[];
  teamMembers: TeamMemberProfile[];
  auditLogs: AuditLogEntry[];
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type CustomerPayload = {
  id?: string;
  name: string;
  phone: string;
  source: string;
  preferredContact: string;
  city: string;
  segment: string;
  vip: boolean;
  tags: string[] | string;
  note: string;
};

export type DeleteCustomerResponse = {
  ok: true;
  id: string;
  detachedOrders: number;
  detachedFollowUps: number;
  deletedTouchpoints: number;
  detachedTickets: number;
  detachedInboxThreads: number;
};

export type OrderPayload = {
  id?: string;
  customer: string;
  channel: string;
  item: string;
  amount: number;
  status: string;
  note: string;
};

type StatusPayload = {
  id: string;
  status: string;
};

type StoreSettingsPayload = {
  profitMarginPercent: number;
  monthlyProfitGoal: number;
};

export type NapominkaPayload = {
  id?: string;
  title: string;
  note: string;
  kanal: string;
  dueAt: string;
  customerId: string;
  done?: boolean;
};

export type IntegraciyaPayload = {
  id: string;
  accountLabel: string;
  note: string;
  isEnabled: boolean;
};

export type KasaniePayload = {
  title: string;
  note: string;
  kanal: string;
  direction: string;
  customerId: string;
  orderId?: string;
};

export type ObrasheniePayload = {
  id: string;
  status: string;
  priority: string;
  internalNote: string;
  replyMessage?: string;
};

export type InboxReplyPayload = {
  threadId: string;
  body: string;
};

export type InboxThreadPayload = {
  threadId: string;
  status?: string;
  assignedRole?: string;
  markRead?: boolean;
};

export type TeamMemberPayload = {
  id?: string;
  name: string;
  email: string;
  role: "MANAGER" | "SELLER";
  password?: string;
};

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export async function fetchBootstrapData() {
  const response = await fetch("/api/bootstrap");
  return parseJson<BootstrapResponse>(response);
}

export async function fetchAuditLogs() {
  const response = await fetch("/api/activity");
  return parseJson<{ auditLogs: AuditLogEntry[] }>(response);
}

export async function fetchAnalytics() {
  const response = await fetch("/api/analytics");
  return parseJson<{ analytics: AnalyticsSnapshot }>(response);
}

export async function fetchOrders(params: Record<string, string>) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`/api/orders?${query}`);
  return parseJson<{ orders: Order[] }>(response);
}

export async function fetchCustomers(params: Record<string, string>) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`/api/customers?${query}`);
  return parseJson<{ customers: Customer[] }>(response);
}

export async function fetchKasaniya(customerId?: string) {
  const query = new URLSearchParams(customerId ? { customerId } : {}).toString();
  const suffix = query ? `?${query}` : "";
  const response = await fetch(`/api/touchpoints${suffix}`);
  return parseJson<{ kasaniya: Kasanie[] }>(response);
}

export async function login(payload: LoginPayload) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ ok: true }>(response);
}

export async function logout() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
  });
  return parseJson<{ ok: true }>(response);
}

export async function createCustomer(payload: CustomerPayload) {
  const response = await fetch("/api/customers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Customer>(response);
}

export async function updateCustomer(payload: CustomerPayload) {
  const response = await fetch("/api/customers", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Customer>(response);
}

export async function deleteCustomer(customerId: string) {
  const response = await fetch(`/api/customers?id=${encodeURIComponent(customerId)}`, {
    method: "DELETE",
  });
  return parseJson<DeleteCustomerResponse>(response);
}

export async function upsertOrder(payload: OrderPayload, isEditing: boolean) {
  const response = await fetch("/api/orders", {
    method: isEditing ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Order>(response);
}

export async function updateOrderStatus(payload: StatusPayload) {
  const response = await fetch("/api/orders", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Order>(response);
}

export async function deleteOrder(orderId: string) {
  const response = await fetch(`/api/orders?id=${encodeURIComponent(orderId)}`, {
    method: "DELETE",
  });
  return parseJson<{ ok: true; id: string }>(response);
}

export async function updateStoreSettings(payload: StoreSettingsPayload) {
  const response = await fetch("/api/store-settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<StoreSettingsPayload>(response);
}

export async function fetchNapominki() {
  const response = await fetch("/api/followups");
  return parseJson<{ napominki: Napominka[] }>(response);
}

export async function saveNapominka(payload: NapominkaPayload) {
  const response = await fetch("/api/followups", {
    method: payload.id ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Napominka>(response);
}

export async function fetchIntegracii() {
  const response = await fetch("/api/integrations");
  return parseJson<{ integracii: Integraciya[] }>(response);
}

export async function updateIntegraciya(payload: IntegraciyaPayload) {
  const response = await fetch("/api/integrations", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Integraciya>(response);
}

export async function saveKasanie(payload: KasaniePayload) {
  const response = await fetch("/api/touchpoints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Kasanie>(response);
}

export async function fetchAdminTickets() {
  const response = await fetch("/api/admin/tickets");
  return parseJson<{ obrasheniya: Obrashenie[] }>(response);
}

export async function updateObrashenie(payload: ObrasheniePayload) {
  const response = await fetch("/api/admin/tickets", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ obrashenie: Obrashenie }>(response);
}

export async function fetchInboxThreads() {
  const response = await fetch("/api/inbox");
  return parseJson<{ threads: InboxThread[] }>(response);
}

export async function sendInboxReply(payload: InboxReplyPayload) {
  const response = await fetch("/api/inbox", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ thread: InboxThread }>(response);
}

export async function updateInboxThread(payload: InboxThreadPayload) {
  const response = await fetch("/api/inbox", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ thread: InboxThread }>(response);
}

export async function intakeInbox(payload: InboxIntakeFormState) {
  const response = await fetch("/api/inbox/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ thread: InboxThread }>(response);
}

export async function fetchTeamMembers() {
  const response = await fetch("/api/team");
  return parseJson<{ teamMembers: TeamMemberProfile[] }>(response);
}

export async function createTeamMember(payload: TeamMemberPayload) {
  const response = await fetch("/api/team", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ teamMember: TeamMemberProfile }>(response);
}

export async function updateTeamMember(payload: TeamMemberPayload & { id: string }) {
  const response = await fetch("/api/team", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<{ teamMember: TeamMemberProfile }>(response);
}

export async function deleteTeamMember(teamMemberId: string) {
  const response = await fetch(`/api/team?id=${encodeURIComponent(teamMemberId)}`, {
    method: "DELETE",
  });
  return parseJson<{ ok: true; id: string }>(response);
}
