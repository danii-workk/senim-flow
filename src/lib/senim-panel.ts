import {
  AnalyticsSnapshot,
  AdminFiltersState,
  Customer,
  CustomerFormState,
  InboxIntakeFormState,
  KasanieFormState,
  Obrashenie,
  NapominkaFormState,
  Order,
  OrderFormState,
  TeamMemberFormState,
  buildAnalyticsSnapshot,
  initialObrasheniya,
  initialCustomers,
  initialKasaniya,
  initialNapominki,
  initialOrders,
} from "@/lib/senim-data";

const bazaMarzhi = 35;
const bazaCeli = 450000;

export const nachAnalitika = buildAnalyticsSnapshot({
  orders: initialOrders,
  customers: initialCustomers,
  profitMarginPercent: bazaMarzhi,
  monthlyProfitGoal: bazaCeli,
});

export const nachNapominki = initialNapominki;
export const nachKasaniya = initialKasaniya;
export const nachObrasheniya = initialObrasheniya;

export function sozdatFormuZakaza(klienty: Customer[]): OrderFormState {
  return {
    customer: klienty[0]?.name ?? "",
    channel: klienty[0]?.source ?? "Instagram",
    item: "",
    amount: "",
    status: "Новый",
    note: "",
  };
}

export function sozdatFormuKlienta(): CustomerFormState {
  return {
    name: "",
    phone: "",
    source: "Instagram",
    preferredContact: "Instagram",
    city: "",
    segment: "Новый",
    vip: false,
    tags: "",
    note: "",
  };
}

export function sozdatFormuKomandy(): TeamMemberFormState {
  return {
    name: "",
    email: "",
    role: "SELLER",
    password: "",
  };
}

export function sozdatFormuIntake(): InboxIntakeFormState {
  return {
    channel: "WhatsApp",
    customerName: "",
    customerPhone: "",
    orderId: "",
    message: "",
    source: "manual_intake",
    assignedRole: "MANAGER",
  };
}

export function sozdatFormuNapominki(): NapominkaFormState {
  const zavtra = new Date();
  zavtra.setDate(zavtra.getDate() + 1);
  zavtra.setHours(12, 0, 0, 0);

  return {
    title: "",
    note: "",
    kanal: "WhatsApp",
    dueAt: zavtra.toISOString().slice(0, 16),
    customerId: "",
  };
}

export function sozdatFormuKasaniya(customerId = ""): KasanieFormState {
  return {
    title: "",
    note: "",
    kanal: "WhatsApp",
    direction: "outgoing",
    customerId,
  };
}

export function sozdatFormuNastroek(analitika: AnalyticsSnapshot) {
  return {
    profitMarginPercent: String(analitika.profitMarginPercent),
    monthlyProfitGoal: String(analitika.monthlyProfitGoal),
  };
}

export function sozdatAdminFiltry(): AdminFiltersState {
  return {
    status: "Все",
    priority: "Все",
    query: "",
  };
}

export function sortObrasheniya(obrasheniya: Obrashenie[]) {
  return [...obrasheniya].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

export function normKlienta(
  klient: Partial<Customer> & Pick<Customer, "id" | "name">,
): Customer {
  return {
    id: klient.id,
    name: klient.name,
    phone: klient.phone ?? "",
    source: klient.source ?? "Instagram",
    preferredContact: klient.preferredContact ?? klient.source ?? "Instagram",
    city: klient.city ?? "",
    segment: klient.segment ?? "Новый",
    vip: klient.vip ?? false,
    tags: klient.tags ?? [],
    note: klient.note ?? "",
    createdAt: klient.createdAt,
  };
}

export function pereschitatAnalitiku(
  zakazy: Order[],
  klienty: Customer[],
  analitika: AnalyticsSnapshot,
) {
  return buildAnalyticsSnapshot({
    orders: zakazy,
    customers: klienty,
    profitMarginPercent: analitika.profitMarginPercent,
    monthlyProfitGoal: analitika.monthlyProfitGoal,
  });
}
