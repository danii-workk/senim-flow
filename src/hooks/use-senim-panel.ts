"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchAuditLogs,
  createCustomer,
  createTeamMember,
  deleteCustomer,
  deleteOrder,
  deleteTeamMember,
  fetchAdminTickets,
  fetchAnalytics,
  fetchBootstrapData,
  fetchCustomers,
  fetchInboxThreads,
  fetchTeamMembers,
  fetchIntegracii,
  fetchKasaniya,
  fetchNapominki,
  fetchOrders,
  intakeInbox,
  login,
  logout,
  saveKasanie,
  saveNapominka,
  sendInboxReply,
  updateTeamMember,
  updateInboxThread,
  updateCustomer,
  updateIntegraciya,
  updateObrashenie,
  updateOrderStatus,
  updateStoreSettings,
  upsertOrder,
} from "@/lib/senim-api";
import {
  AdminFiltersState,
  AuditLogEntry,
  AnalyticsSnapshot,
  Customer,
  CustomersFilterState,
  CustomerFormState,
  InboxIntakeFormState,
  InboxThread,
  Integraciya,
  Kasanie,
  KasanieFormState,
  Napominka,
  NapominkaFormState,
  Obrashenie,
  Order,
  OrdersFilterState,
  OrderFormState,
  OrderStatus,
  parseTags,
  SessionUserProfile,
  TeamMemberFormState,
  TeamMemberProfile,
} from "@/lib/senim-data";
import {
  nachAnalitika,
  nachKasaniya,
  nachNapominki,
  nachObrasheniya,
  normKlienta,
  pereschitatAnalitiku,
  sozdatAdminFiltry,
  sozdatFormuKomandy,
  sozdatFormuIntake,
  sozdatFormuKasaniya,
  sozdatFormuKlienta,
  sozdatFormuNapominki,
  sozdatFormuNastroek,
  sozdatFormuZakaza,
} from "@/lib/senim-panel";

const demoEmail = "founder@senimflow.kz";

type AuthState = "loading" | "authenticated" | "unauthenticated";
type SessiyaUser = SessionUserProfile;
type LoginForma = { email: string; password: string };
type FormaNastroek = { profitMarginPercent: string; monthlyProfitGoal: string };
type Otklik = { type: "success" | "error" | "info"; message: string } | null;

const localKeys = {
  zakazy: "senim-flow-orders",
  klienty: "senim-flow-customers",
};

export function useSenimPanel() {
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [user, setUser] = useState<SessiyaUser | null>(null);
  const [loginForm, setLoginForm] = useState<LoginForma>({
    email: demoEmail,
    password: "",
  });
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [zakazy, setZakazy] = useState<Order[]>([]);
  const [klienty, setKlienty] = useState<Customer[]>([]);
  const [analitika, setAnalitika] = useState<AnalyticsSnapshot>(nachAnalitika);
  const [integracii, setIntegracii] = useState<Integraciya[]>([]);
  const [napominki, setNapominki] = useState<Napominka[]>(nachNapominki);
  const [kasaniya, setKasaniya] = useState<Kasanie[]>(nachKasaniya);
  const [obrasheniya, setObrasheniya] = useState<Obrashenie[]>(nachObrasheniya);
  const [inboxThreads, setInboxThreads] = useState<InboxThread[]>([]);
  const [komanda, setKomanda] = useState<TeamMemberProfile[]>([]);
  const [aktivnost, setAktivnost] = useState<AuditLogEntry[]>([]);
  const [novyeSobytiya, setNovyeSobytiya] = useState(0);

  const [formaZakaza, setFormaZakaza] = useState<OrderFormState>(sozdatFormuZakaza([]));
  const [formaKlienta, setFormaKlienta] = useState<CustomerFormState>(sozdatFormuKlienta());
  const [formaKomandy, setFormaKomandy] = useState<TeamMemberFormState>(sozdatFormuKomandy());
  const [formaIntake, setFormaIntake] = useState<InboxIntakeFormState>(sozdatFormuIntake());
  const [formaNastroek, setFormaNastroek] = useState<FormaNastroek>(
    sozdatFormuNastroek(nachAnalitika),
  );
  const [formaNapominki, setFormaNapominki] = useState<NapominkaFormState>(
    sozdatFormuNapominki(),
  );
  const [formaKasaniya, setFormaKasaniya] = useState<KasanieFormState>(
    sozdatFormuKasaniya(),
  );

  const [filtrZakazov, setFiltrZakazov] = useState<OrdersFilterState>({
    query: "",
    status: "Все",
    channel: "Все",
    sort: "newest",
  });
  const [filtrKlientov, setFiltrKlientov] = useState<CustomersFilterState>({
    query: "",
    source: "Все",
    sort: "newest",
  });
  const [filtrAdmina, setFiltrAdmina] = useState<AdminFiltersState>(sozdatAdminFiltry());

  const [redZakazId, setRedZakazId] = useState<string | null>(null);
  const [redKlientId, setRedKlientId] = useState<string | null>(null);
  const [redUchastnikId, setRedUchastnikId] = useState<string | null>(null);
  const [vybranKlientId, setVybranKlientId] = useState<string | null>(null);

  const [zagruzka, setZagruzka] = useState(false);
  const [obnovSpiski, setObnovSpiski] = useState(false);
  const [bootstrapError, setBootstrapError] = useState("");
  const [otklik, setOtklik] = useState<Otklik>(null);
  const [obnovAktivnost, setObnovAktivnost] = useState(false);

  const [sohrZakaza, setSohrZakaza] = useState(false);
  const [sohrKlienta, setSohrKlienta] = useState(false);
  const [sohrNastroek, setSohrNastroek] = useState(false);
  const [sohrNapominki, setSohrNapominki] = useState(false);
  const [sohrKasaniya, setSohrKasaniya] = useState(false);
  const [sohrKomandy, setSohrKomandy] = useState(false);
  const [otpravkaIntake, setOtpravkaIntake] = useState(false);
  const [toggleNapominkiId, setToggleNapominkiId] = useState<string | null>(null);
  const [toggleIntegrId, setToggleIntegrId] = useState<string | null>(null);
  const [statusZakazaId, setStatusZakazaId] = useState<string | null>(null);
  const [udalZakazaId, setUdalZakazaId] = useState<string | null>(null);
  const [udalKlientaId, setUdalKlientaId] = useState<string | null>(null);
  const [udalUchastnikaId, setUdalUchastnikaId] = useState<string | null>(null);
  const [sohrObrasheniyaId, setSohrObrasheniyaId] = useState<string | null>(null);
  const [sohrInboxId, setSohrInboxId] = useState<string | null>(null);
  const activityIdsRef = useRef<string[]>([]);

  const imenaKlientov = useMemo(
    () => new Set(klienty.map((klient) => klient.name.trim().toLowerCase())),
    [klienty],
  );

  function osvezhitAnalitikuLokalno(nextZakazy: Order[], nextKlienty: Customer[]) {
    setAnalitika((tekAnalitika) => pereschitatAnalitiku(nextZakazy, nextKlienty, tekAnalitika));
  }

  async function osvezhitAnalitiku() {
    try {
      const rezultat = await fetchAnalytics();
      setAnalitika(rezultat.analytics);
    } catch {
      osvezhitAnalitikuLokalno(zakazy, klienty);
    }
  }

  const primenitAktivnost = useCallback((
    nextLogs: AuditLogEntry[],
    options?: { countAsNew?: boolean },
  ) => {
    if (options?.countAsNew && activityIdsRef.current.length > 0) {
      const knownIds = new Set(activityIdsRef.current);
      const addedCount = nextLogs.filter((log) => !knownIds.has(log.id)).length;

      if (addedCount > 0) {
        setNovyeSobytiya((tek) => tek + addedCount);
      }
    }

    activityIdsRef.current = nextLogs.map((log) => log.id);
    setAktivnost(nextLogs);
  }, []);

  const osvezhitAktivnost = useCallback(async (options?: {
    silent?: boolean;
    countAsNew?: boolean;
  }) => {
    try {
      if (!options?.silent) {
        setObnovAktivnost(true);
      }

      const rezultat = await fetchAuditLogs();
      primenitAktivnost(rezultat.auditLogs, { countAsNew: options?.countAsNew });
    } finally {
      if (!options?.silent) {
        setObnovAktivnost(false);
      }
    }
  }, [primenitAktivnost]);

  function sbrositNovyeSobytiya() {
    setNovyeSobytiya(0);
  }

  async function osvezhitSupportDesk(customerId?: string) {
    try {
      const [integrResult, napResult, kasResult, adminResult] = await Promise.allSettled([
        fetchIntegracii(),
        fetchNapominki(),
        fetchKasaniya(customerId),
        fetchAdminTickets(),
      ]);

      if (integrResult.status === "fulfilled") {
        setIntegracii(integrResult.value.integracii);
      }

      if (napResult.status === "fulfilled") {
        setNapominki(napResult.value.napominki);
      }

      if (kasResult.status === "fulfilled") {
        setKasaniya(kasResult.value.kasaniya);
      }

      if (adminResult.status === "fulfilled") {
        setObrasheniya(adminResult.value.obrasheniya);
      }
    } catch {
      return null;
    }
  }

  useEffect(() => {
    void fetch("/api/auth/session")
      .then(async (response) => {
        if (!response.ok) throw new Error("unauthorized");
        return response.json();
      })
      .then((data: { user: SessiyaUser }) => {
        setUser(data.user);
        setAuthState("authenticated");
      })
      .catch(() => setAuthState("unauthenticated"));
  }, []);

  useEffect(() => {
    if (authState !== "authenticated") return;

    setBootstrapError("");
    setZagruzka(true);

    void fetchBootstrapData()
      .then((data) => {
        const gotovyeKlienty = data.customers.map(normKlienta);
        setZakazy(data.orders);
        setKlienty(gotovyeKlienty);
        setAnalitika(data.analytics);
        setIntegracii(data.integracii);
        setNapominki(data.napominki);
        setKasaniya(data.kasaniya);
        setObrasheniya(data.obrasheniya);
        setInboxThreads(data.inboxThreads);
        setKomanda(data.teamMembers);
        primenitAktivnost(data.auditLogs);
        setNovyeSobytiya(0);
        setUser(data.user);
        setFormaZakaza(sozdatFormuZakaza(gotovyeKlienty));
        setFormaKasaniya(sozdatFormuKasaniya(gotovyeKlienty[0]?.id ?? ""));
      })
      .catch(() => {
        setBootstrapError("Не удалось загрузить данные из базы, показываем локальный снимок.");

        try {
          const localZakazy = window.localStorage.getItem(localKeys.zakazy);
          const localKlienty = window.localStorage.getItem(localKeys.klienty);
          const bazaZakazov = localZakazy ? (JSON.parse(localZakazy) as Order[]) : [];
          const bazaKlientov = localKlienty
            ? (JSON.parse(localKlienty) as Customer[]).map(normKlienta)
            : [];

          setZakazy(bazaZakazov);
          setKlienty(bazaKlientov);
          setKomanda([]);
          setAnalitika(pereschitatAnalitiku(bazaZakazov, bazaKlientov, nachAnalitika));
          setFormaZakaza(sozdatFormuZakaza(bazaKlientov));
          setFormaKasaniya(sozdatFormuKasaniya(bazaKlientov[0]?.id ?? ""));
        } catch {
          return null;
        }
      })
      .finally(() => setZagruzka(false));
  }, [authState, primenitAktivnost]);

  useEffect(() => {
    if (authState !== "authenticated") return;

    const controller = new AbortController();
    setObnovSpiski(true);

    const timer = window.setTimeout(() => {
      void Promise.all([
        fetchOrders({
          query: filtrZakazov.query,
          status: filtrZakazov.status,
          channel: filtrZakazov.channel,
          sort: filtrZakazov.sort,
        }),
        fetchCustomers({
          query: filtrKlientov.query,
          source: filtrKlientov.source,
        }),
      ])
        .then(([zakazyResult, klientyResult]) => {
          if (controller.signal.aborted) return;
          setZakazy(zakazyResult.orders);
          setKlienty(klientyResult.customers.map(normKlienta));
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setObnovSpiski(false);
          }
        });
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
      setObnovSpiski(false);
    };
  }, [
    authState,
    filtrZakazov.query,
    filtrZakazov.status,
    filtrZakazov.channel,
    filtrZakazov.sort,
    filtrKlientov.query,
    filtrKlientov.source,
  ]);

  useEffect(() => {
    if (authState !== "authenticated") return;
    if (otklik?.type !== "success") return;
    void osvezhitAktivnost({ silent: true });
  }, [authState, osvezhitAktivnost, otklik]);

  useEffect(() => {
    if (authState !== "authenticated") return;

    const intervalId = window.setInterval(() => {
      void Promise.allSettled([
        osvezhitAktivnost({ silent: true, countAsNew: true }),
        fetchInboxThreads().then((rezultat) => setInboxThreads(rezultat.threads)),
      ]);
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [authState, osvezhitAktivnost]);

  useEffect(() => {
    window.localStorage.setItem(localKeys.zakazy, JSON.stringify(zakazy));
  }, [zakazy]);

  useEffect(() => {
    window.localStorage.setItem(localKeys.klienty, JSON.stringify(klienty));
  }, [klienty]);

  useEffect(() => {
    if (!otklik) return;
    const timer = window.setTimeout(() => setOtklik(null), 4000);
    return () => window.clearTimeout(timer);
  }, [otklik]);

  useEffect(() => {
    setFormaNastroek(sozdatFormuNastroek(analitika));
  }, [analitika]);

  async function handleLogin() {
    setLoginError("");
    setIsLoggingIn(true);

    try {
      await login(loginForm);
      const sessionResponse = await fetch("/api/auth/session");
      const sessionData = (await sessionResponse.json()) as { user: SessiyaUser };
      setUser(sessionData.user);
      setAuthState("authenticated");
      setLoginForm((tek) => ({ ...tek, password: "" }));
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Не удалось войти.");
      setAuthState("unauthenticated");
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setUser(null);
      setInboxThreads([]);
      setKomanda([]);
      setAktivnost([]);
      activityIdsRef.current = [];
      setNovyeSobytiya(0);
      setAuthState("unauthenticated");
    }
  }

  function handleOrderFormChange<K extends keyof OrderFormState>(
    key: K,
    value: OrderFormState[K],
  ) {
    setFormaZakaza((tek) => ({ ...tek, [key]: value }));
  }

  function handleCustomerFormChange<K extends keyof CustomerFormState>(
    key: K,
    value: CustomerFormState[K],
  ) {
    setFormaKlienta((tek) => ({ ...tek, [key]: value }));
  }

  function handleTeamFormChange<K extends keyof TeamMemberFormState>(
    key: K,
    value: TeamMemberFormState[K],
  ) {
    setFormaKomandy((tek) => ({ ...tek, [key]: value }));
  }

  function handleIntakeFormChange<K extends keyof InboxIntakeFormState>(
    key: K,
    value: InboxIntakeFormState[K],
  ) {
    setFormaIntake((tek) => ({ ...tek, [key]: value }));
  }

  function handleKasanieFormChange<K extends keyof KasanieFormState>(
    key: K,
    value: KasanieFormState[K],
  ) {
    setFormaKasaniya((tek) => ({ ...tek, [key]: value }));
  }

  function handleOrdersFilterChange<K extends keyof OrdersFilterState>(
    key: K,
    value: OrdersFilterState[K],
  ) {
    setFiltrZakazov((tek) => ({ ...tek, [key]: value }));
  }

  function handleCustomersFilterChange<K extends keyof CustomersFilterState>(
    key: K,
    value: CustomersFilterState[K],
  ) {
    setFiltrKlientov((tek) => ({ ...tek, [key]: value }));
  }

  function handleAdminFilterChange<K extends keyof AdminFiltersState>(
    key: K,
    value: AdminFiltersState[K],
  ) {
    setFiltrAdmina((tek) => ({ ...tek, [key]: value }));
  }

  function handleSettingsFormChange<K extends keyof FormaNastroek>(
    key: K,
    value: FormaNastroek[K],
  ) {
    setFormaNastroek((tek) => ({ ...tek, [key]: value }));
  }

  function handleNapominkaFormChange<K extends keyof NapominkaFormState>(
    key: K,
    value: NapominkaFormState[K],
  ) {
    setFormaNapominki((tek) => ({ ...tek, [key]: value }));
  }

  function handleSelectCustomer(customerId: string) {
    setVybranKlientId(customerId);
    setFormaKasaniya((tek) => ({ ...tek, customerId }));
  }

  async function handleCreateOrder() {
    if (!formaZakaza.customer.trim() || !formaZakaza.item.trim() || !formaZakaza.amount.trim()) {
      setOtklik({ type: "error", message: "Заполни клиента, товар и сумму заказа." });
      return;
    }

    const summa = Number(formaZakaza.amount.replace(/[^\d]/g, ""));
    if (Number.isNaN(summa) || summa <= 0) {
      setOtklik({ type: "error", message: "Сумма заказа должна быть больше нуля." });
      return;
    }

    setSohrZakaza(true);

    try {
      const zakaz = await upsertOrder(
        {
          id: redZakazId ?? undefined,
          customer: formaZakaza.customer.trim(),
          channel: formaZakaza.channel,
          item: formaZakaza.item.trim(),
          amount: summa,
          status: formaZakaza.status,
          note: formaZakaza.note.trim(),
        },
        Boolean(redZakazId),
      );

      const nextZakazy = redZakazId
        ? zakazy.map((tekZakaz) => (tekZakaz.id === redZakazId ? zakaz : tekZakaz))
        : [zakaz, ...zakazy];

      let nextKlienty = klienty;
      if (!imenaKlientov.has(zakaz.customer.toLowerCase())) {
        nextKlienty = [
          {
            id: zakaz.customerId ?? `temp-${Date.now()}`,
            name: zakaz.customer,
            phone: "",
            source: zakaz.channel,
            preferredContact: zakaz.channel,
            city: "",
            segment: "Новый",
            vip: false,
            tags: ["auto-created"],
            note: redZakazId
              ? "Добавлен автоматически при обновлении заказа."
              : "Добавлен автоматически из заказа.",
            createdAt: zakaz.createdAt,
          },
          ...klienty,
        ];
      }

      setZakazy(nextZakazy);
      setKlienty(nextKlienty);
      osvezhitAnalitikuLokalno(nextZakazy, nextKlienty);
      void osvezhitAnalitiku();

      setFormaZakaza({
        ...sozdatFormuZakaza(nextKlienty),
        customer: formaZakaza.customer.trim(),
        channel: formaZakaza.channel,
      });
      setRedZakazId(null);
      setOtklik({
        type: "success",
        message: redZakazId ? "Заказ обновлен." : "Заказ добавлен.",
      });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось сохранить заказ.",
      });
    } finally {
      setSohrZakaza(false);
    }
  }

  async function handleSaveCustomer() {
    const fio = formaKlienta.name.trim();
    if (!fio) {
      setOtklik({ type: "error", message: "Укажи имя клиента." });
      return;
    }

    const dubl = klienty.find(
      (klient) => klient.name.trim().toLowerCase() === fio.toLowerCase() && klient.id !== redKlientId,
    );

    if (!redKlientId && dubl) {
      handleSelectCustomer(dubl.id);
      setFormaZakaza((tek) => ({
        ...tek,
        customer: dubl.name,
        channel: dubl.source,
      }));
      setOtklik({
        type: "info",
        message: "Такой клиент уже есть в базе. Открыли существующую карточку.",
      });
      return;
    }

    setSohrKlienta(true);

    try {
      const payload = {
        id: redKlientId ?? undefined,
        name: fio,
        phone: formaKlienta.phone.trim(),
        source: formaKlienta.source,
        preferredContact: formaKlienta.preferredContact,
        city: formaKlienta.city.trim(),
        segment: formaKlienta.segment,
        vip: formaKlienta.vip,
        tags: parseTags(formaKlienta.tags),
        note: formaKlienta.note.trim(),
      };

      const rezultat = redKlientId ? await updateCustomer(payload) : await createCustomer(payload);
      const klient = normKlienta(rezultat);
      const nextKlienty = redKlientId
        ? klienty.map((tekKlient) => (tekKlient.id === redKlientId ? klient : tekKlient))
        : [klient, ...klienty];
      const nextZakazy = redKlientId
        ? zakazy.map((tekZakaz) =>
            tekZakaz.customerId === redKlientId
              ? { ...tekZakaz, customer: klient.name }
              : tekZakaz,
          )
        : zakazy;

      setKlienty(nextKlienty);
      setZakazy(nextZakazy);
      handleSelectCustomer(klient.id);
      setRedKlientId(null);
      setFormaKlienta(sozdatFormuKlienta());
      setFormaZakaza((tek) => ({
        ...tek,
        customer: klient.name,
        channel: klient.source,
      }));
      osvezhitAnalitikuLokalno(nextZakazy, nextKlienty);
      void osvezhitAnalitiku();

      setOtklik({
        type: "success",
        message: redKlientId ? "Профиль клиента обновлен." : "Клиент сохранен.",
      });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось сохранить клиента.",
      });
    } finally {
      setSohrKlienta(false);
    }
  }

  async function handleSaveTeamMember() {
    const name = formaKomandy.name.trim();
    const email = formaKomandy.email.trim().toLowerCase();
    const password = formaKomandy.password.trim();

    if (!name || !email) {
      setOtklik({ type: "error", message: "Укажи имя и email участника команды." });
      return;
    }

    if (!redUchastnikId && !password) {
      setOtklik({ type: "error", message: "Для нового участника нужен пароль." });
      return;
    }

    setSohrKomandy(true);

    try {
      const payload = {
        name,
        email,
        role: formaKomandy.role,
        password: password || undefined,
      };

      const result = redUchastnikId
        ? await updateTeamMember({ id: redUchastnikId, ...payload })
        : await createTeamMember(payload);

      const nextKomanda = redUchastnikId
        ? komanda.map((member) =>
            member.id === redUchastnikId ? result.teamMember : member,
          )
        : [...komanda, result.teamMember];

      setKomanda(nextKomanda);
      setRedUchastnikId(null);
      setFormaKomandy(sozdatFormuKomandy());
      setOtklik({
        type: "success",
        message: redUchastnikId ? "Профиль участника обновлен." : "Участник добавлен в команду.",
      });
    } catch (error) {
      setOtklik({
        type: "error",
        message:
          error instanceof Error ? error.message : "Не удалось сохранить участника команды.",
      });
    } finally {
      setSohrKomandy(false);
    }
  }

  async function handleSaveKasanie() {
    if (!formaKasaniya.title.trim() || !formaKasaniya.customerId) {
      setOtklik({ type: "error", message: "Нужны клиент и короткий заголовок касания." });
      return;
    }

    setSohrKasaniya(true);

    try {
      const kasanie = await saveKasanie({
        title: formaKasaniya.title.trim(),
        note: formaKasaniya.note.trim(),
        kanal: formaKasaniya.kanal,
        direction: formaKasaniya.direction,
        customerId: formaKasaniya.customerId,
      });

      setKasaniya((tek) => [kasanie, ...tek]);
      setFormaKasaniya(sozdatFormuKasaniya(formaKasaniya.customerId));
      setOtklik({ type: "success", message: "Касание сохранено в историю клиента." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось сохранить касание.",
      });
    } finally {
      setSohrKasaniya(false);
    }
  }

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setStatusZakazaId(orderId);

    try {
      const zakaz = await updateOrderStatus({ id: orderId, status: nextStatus });
      const nextZakazy = zakazy.map((tekZakaz) => (tekZakaz.id === orderId ? zakaz : tekZakaz));

      setZakazy(nextZakazy);
      osvezhitAnalitikuLokalno(nextZakazy, klienty);
      void osvezhitAnalitiku();
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить статус.",
      });
    } finally {
      setStatusZakazaId(null);
    }
  }

  async function handleUpdateObrashenie(
    id: string,
    status: Obrashenie["status"],
    priority: Obrashenie["priority"],
    internalNote: string,
    replyMessage: string,
  ) {
    setSohrObrasheniyaId(id);

    try {
      const rezultat = await updateObrashenie({
        id,
        status,
        priority,
        internalNote,
        replyMessage: replyMessage.trim(),
      });

      setObrasheniya((tek) =>
        tek.map((obrashenie) =>
          obrashenie.id === id ? rezultat.obrashenie : obrashenie,
        ),
      );
      setOtklik({ type: "success", message: "Обращение обновлено." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить обращение.",
      });
    } finally {
      setSohrObrasheniyaId(null);
    }
  }

  async function handleSaveSettings() {
    const marzha = Number(formaNastroek.profitMarginPercent.replace(/[^\d]/g, ""));
    const cel = Number(formaNastroek.monthlyProfitGoal.replace(/[^\d]/g, ""));

    if (!Number.isFinite(marzha) || marzha < 1 || marzha > 95) {
      setOtklik({ type: "error", message: "Маржа должна быть в диапазоне от 1% до 95%." });
      return;
    }

    if (!Number.isFinite(cel) || cel < 0) {
      setOtklik({ type: "error", message: "Цель по прибыли должна быть нулем или больше." });
      return;
    }

    setSohrNastroek(true);

    try {
      const nastroiki = await updateStoreSettings({
        profitMarginPercent: marzha,
        monthlyProfitGoal: cel,
      });

      setAnalitika({
        ...pereschitatAnalitiku(zakazy, klienty, analitika),
        profitMarginPercent: nastroiki.profitMarginPercent,
        monthlyProfitGoal: nastroiki.monthlyProfitGoal,
      });
      setOtklik({ type: "success", message: "Настройки прибыли обновлены." });
      void osvezhitAnalitiku();
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить настройки.",
      });
    } finally {
      setSohrNastroek(false);
    }
  }

  async function handleSendInboxReply(threadId: string, body: string) {
    const text = body.trim();
    if (!text) {
      setOtklik({ type: "error", message: "Введите ответ для клиента." });
      return;
    }

    setSohrInboxId(threadId);

    try {
      const rezultat = await sendInboxReply({ threadId, body: text });
      setInboxThreads((tek) =>
        tek.map((thread) => (thread.id === threadId ? rezultat.thread : thread)),
      );
      setOtklik({ type: "success", message: "Ответ отправлен в inbox." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось отправить ответ.",
      });
    } finally {
      setSohrInboxId(null);
    }
  }

  async function handleUpdateInbox(
    threadId: string,
    payload: { status?: string; assignedRole?: string; markRead?: boolean },
  ) {
    setSohrInboxId(threadId);

    try {
      const rezultat = await updateInboxThread({ threadId, ...payload });
      setInboxThreads((tek) =>
        tek.map((thread) => (thread.id === threadId ? rezultat.thread : thread)),
      );
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить inbox.",
      });
    } finally {
      setSohrInboxId(null);
    }
  }

  async function handleRefreshInbox() {
    try {
      const rezultat = await fetchInboxThreads();
      setInboxThreads(rezultat.threads);
    } catch {
      return null;
    }
  }

  async function handleRefreshTeam() {
    if (user?.role !== "ADMIN") return;

    try {
      const rezultat = await fetchTeamMembers();
      setKomanda(rezultat.teamMembers);
    } catch {
      return null;
    }
  }

  async function handleSaveNapominka() {
    if (!formaNapominki.title.trim() || !formaNapominki.dueAt) {
      setOtklik({ type: "error", message: "Нужны заголовок и дата напоминания." });
      return;
    }

    setSohrNapominki(true);

    try {
      const novaNapominka = await saveNapominka({
        title: formaNapominki.title.trim(),
        note: formaNapominki.note.trim(),
        kanal: formaNapominki.kanal,
        dueAt: new Date(formaNapominki.dueAt).toISOString(),
        customerId: formaNapominki.customerId,
      });

      setNapominki((tek) => [novaNapominka, ...tek]);
      setFormaNapominki(sozdatFormuNapominki());
      setOtklik({ type: "success", message: "Напоминание добавлено." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось сохранить напоминание.",
      });
    } finally {
      setSohrNapominki(false);
    }
  }

  async function handleToggleNapominka(napominkaId: string, done: boolean) {
    setToggleNapominkiId(napominkaId);

    try {
      const updated = await saveNapominka({
        id: napominkaId,
        title: "",
        note: "",
        kanal: "WhatsApp",
        dueAt: new Date().toISOString(),
        customerId: "",
        done,
      });
      setNapominki((tek) =>
        tek.map((napominka) => (napominka.id === napominkaId ? updated : napominka)),
      );
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить напоминание.",
      });
    } finally {
      setToggleNapominkiId(null);
    }
  }

  async function handleToggleIntegraciya(integrId: string) {
    const tekIntegr = integracii.find((item) => item.id === integrId);
    if (!tekIntegr) return;

    setToggleIntegrId(integrId);

    try {
      const updated = await updateIntegraciya({
        id: integrId,
        accountLabel: tekIntegr.accountLabel,
        note: tekIntegr.note,
        isEnabled: !tekIntegr.isEnabled,
      });

      setIntegracii((tek) => tek.map((item) => (item.id === integrId ? updated : item)));
      setOtklik({
        type: "success",
        message: updated.isEnabled
          ? `${updated.title} активирована.`
          : `${updated.title} переведена в режим подготовки.`,
      });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось обновить интеграцию.",
      });
    } finally {
      setToggleIntegrId(null);
    }
  }

  function handleStartEditOrder(order: Order) {
    setRedZakazId(order.id);
    setFormaZakaza({
      customer: order.customer,
      channel: order.channel,
      item: order.item,
      amount: String(order.amount),
      status: order.status,
      note: order.note,
    });
  }

  function handleCancelEditOrder() {
    setRedZakazId(null);
    setFormaZakaza(sozdatFormuZakaza(klienty));
  }

  function handleStartEditCustomer(customer: Customer) {
    setRedKlientId(customer.id);
    handleSelectCustomer(customer.id);
    setFormaKlienta({
      name: customer.name,
      phone: customer.phone,
      source: customer.source,
      preferredContact: customer.preferredContact,
      city: customer.city,
      segment: customer.segment,
      vip: customer.vip,
      tags: customer.tags.join(", "),
      note: customer.note,
    });
  }

  function handleCancelEditCustomer() {
    setRedKlientId(null);
    setFormaKlienta(sozdatFormuKlienta());
  }

  function handleStartEditTeamMember(member: TeamMemberProfile) {
    setRedUchastnikId(member.id);
    setFormaKomandy({
      name: member.name,
      email: member.email,
      role: member.role === "MANAGER" ? "MANAGER" : "SELLER",
      password: "",
    });
  }

  function handleCancelEditTeamMember() {
    setRedUchastnikId(null);
    setFormaKomandy(sozdatFormuKomandy());
  }

  async function handleDeleteOrder(orderId: string) {
    setUdalZakazaId(orderId);

    try {
      await deleteOrder(orderId);
      const nextZakazy = zakazy.filter((tekZakaz) => tekZakaz.id !== orderId);
      setZakazy(nextZakazy);
      osvezhitAnalitikuLokalno(nextZakazy, klienty);
      void osvezhitAnalitiku();

      if (redZakazId === orderId) {
        handleCancelEditOrder();
      }

      setOtklik({ type: "success", message: "Заказ удален." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось удалить заказ.",
      });
    } finally {
      setUdalZakazaId(null);
    }
  }

  async function handleDeleteCustomer(customerId: string) {
    const targetCustomer = klienty.find((klient) => klient.id === customerId);
    if (!targetCustomer) return;

    const shouldDelete =
      typeof window === "undefined"
        ? true
        : window.confirm(
            `Удалить клиента "${targetCustomer.name}" из базы данных? Заказы, обращения и inbox-диалоги останутся в системе без привязки к карточке клиента.`,
          );

    if (!shouldDelete) {
      return;
    }

    setUdalKlientaId(customerId);

    try {
      const rezultat = await deleteCustomer(customerId);
      const nextKlienty = klienty.filter((klient) => klient.id !== customerId);
      const nextZakazy = zakazy.map((zakaz) =>
        zakaz.customerId === customerId
          ? {
              ...zakaz,
              customerId: undefined,
              customer: "Удаленный клиент",
            }
          : zakaz,
      );
      const nextKasaniya = kasaniya.filter((kasanie) => kasanie.customerId !== customerId);
      const nextNapominki = napominki.map((napominka) =>
        napominka.customerId === customerId
          ? { ...napominka, customerId: undefined, customer: undefined }
          : napominka,
      );
      const nextObrasheniya = obrasheniya.map((obrashenie) =>
        obrashenie.customerId === customerId
          ? { ...obrashenie, customerId: undefined, customer: undefined }
          : obrashenie,
      );
      const nextInboxThreads = inboxThreads.map((thread) =>
        thread.customerId === customerId
          ? { ...thread, customerId: undefined, customer: undefined }
          : thread,
      );

      setKlienty(nextKlienty);
      setZakazy(nextZakazy);
      setKasaniya(nextKasaniya);
      setNapominki(nextNapominki);
      setObrasheniya(nextObrasheniya);
      setInboxThreads(nextInboxThreads);
      osvezhitAnalitikuLokalno(nextZakazy, nextKlienty);
      void osvezhitAnalitiku();

      if (vybranKlientId === customerId) {
        setVybranKlientId(null);
      }

      if (redKlientId === customerId) {
        setRedKlientId(null);
        setFormaKlienta(sozdatFormuKlienta());
      }

      if (formaKasaniya.customerId === customerId) {
        setFormaKasaniya(sozdatFormuKasaniya());
      }

      if (formaNapominki.customerId === customerId) {
        setFormaNapominki((tek) => ({ ...tek, customerId: "" }));
      }

      if (formaZakaza.customer.trim().toLowerCase() === targetCustomer.name.trim().toLowerCase()) {
        setFormaZakaza((tek) => ({
          ...tek,
          customer: nextKlienty[0]?.name ?? "",
          channel: nextKlienty[0]?.source ?? tek.channel,
        }));
      }

      const preservedDetails = [
        rezultat.detachedOrders > 0 ? `${rezultat.detachedOrders} заказ(ов)` : null,
        rezultat.detachedFollowUps > 0 ? `${rezultat.detachedFollowUps} follow-up задач` : null,
        rezultat.detachedTickets > 0 ? `${rezultat.detachedTickets} обращений` : null,
        rezultat.detachedInboxThreads > 0 ? `${rezultat.detachedInboxThreads} inbox-диалогов` : null,
      ]
        .filter(Boolean)
        .join(", ");

      const removedDetails = [
        rezultat.deletedTouchpoints > 0 ? `${rezultat.deletedTouchpoints} касаний` : null,
      ]
        .filter(Boolean)
        .join(", ");

      setOtklik({
        type: "success",
        message: [
          "Клиент удален из базы данных.",
          preservedDetails ? `Связанные записи сохранены без карточки: ${preservedDetails}.` : null,
          removedDetails ? `Удалены вместе с клиентом: ${removedDetails}.` : null,
        ]
          .filter(Boolean)
          .join(" "),
      });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось удалить клиента из базы данных.",
      });
    } finally {
      setUdalKlientaId(null);
    }
  }

  async function handleDeleteTeamMember(teamMemberId: string) {
    setUdalUchastnikaId(teamMemberId);

    try {
      await deleteTeamMember(teamMemberId);
      setKomanda((tek) => tek.filter((member) => member.id !== teamMemberId));

      if (redUchastnikId === teamMemberId) {
        handleCancelEditTeamMember();
      }

      setOtklik({ type: "success", message: "Участник удален из команды." });
    } catch (error) {
      setOtklik({
        type: "error",
        message:
          error instanceof Error ? error.message : "Не удалось удалить участника команды.",
      });
    } finally {
      setUdalUchastnikaId(null);
    }
  }

  async function handleSubmitInboxIntake() {
    if (!formaIntake.message.trim()) {
      setOtklik({ type: "error", message: "Нужен текст входящего сообщения." });
      return;
    }

    setOtpravkaIntake(true);

    try {
      const result = await intakeInbox(formaIntake);
      setInboxThreads((tek) => {
        const next = tek.filter((thread) => thread.id !== result.thread.id);
        return [result.thread, ...next];
      });
      setFormaIntake({
        ...sozdatFormuIntake(),
        channel: formaIntake.channel,
        assignedRole: formaIntake.assignedRole,
      });
      setOtklik({ type: "success", message: "Входящее сообщение добавлено в inbox." });
    } catch (error) {
      setOtklik({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось принять входящее сообщение.",
      });
    } finally {
      setOtpravkaIntake(false);
    }
  }

  return {
    authState,
    user,
    loginForm,
    loginError,
    isLoggingIn,
    orders: zakazy,
    customers: klienty,
    analytics: analitika,
    integrations: integracii,
    followUps: napominki,
    kasaniya,
    obrasheniya,
    inboxThreads,
    teamMembers: komanda,
    auditLogs: aktivnost,
    newActivityCount: novyeSobytiya,
    settingsForm: formaNastroek,
    napominkaForm: formaNapominki,
    kasanieForm: formaKasaniya,
    teamForm: formaKomandy,
    intakeForm: formaIntake,
    isBootstrapping: zagruzka,
    isRefreshingLists: obnovSpiski,
    isRefreshingActivity: obnovAktivnost,
    bootstrapError,
    feedback: otklik,
    isSavingOrder: sohrZakaza,
    isSavingCustomer: sohrKlienta,
    isSavingSettings: sohrNastroek,
    isSavingNapominka: sohrNapominki,
    isSavingKasanie: sohrKasaniya,
    isSavingTeamMember: sohrKomandy,
    isSubmittingIntake: otpravkaIntake,
    pendingNapominkaId: toggleNapominkiId,
    pendingIntegraciyaId: toggleIntegrId,
    pendingStatusOrderId: statusZakazaId,
    pendingDeleteOrderId: udalZakazaId,
    pendingDeleteCustomerId: udalKlientaId,
    pendingDeleteTeamMemberId: udalUchastnikaId,
    pendingObrashenieId: sohrObrasheniyaId,
    pendingInboxId: sohrInboxId,
    editingOrderId: redZakazId,
    editingCustomerId: redKlientId,
    editingTeamMemberId: redUchastnikId,
    selectedCustomerId: vybranKlientId,
    orderForm: formaZakaza,
    customerForm: formaKlienta,
    ordersFilters: filtrZakazov,
    customersFilters: filtrKlientov,
    adminFilters: filtrAdmina,
    setLoginForm,
    handleLogin,
    handleLogout,
    handleOrderFormChange,
    handleCustomerFormChange,
    handleTeamFormChange,
    handleIntakeFormChange,
    handleKasanieFormChange,
    handleOrdersFilterChange,
    handleCustomersFilterChange,
    handleAdminFilterChange,
    handleSettingsFormChange,
    handleNapominkaFormChange,
    handleCreateOrder,
    handleSaveCustomer,
    handleSaveTeamMember,
    handleSaveKasanie,
    handleStatusChange,
    handleUpdateObrashenie,
    handleSendInboxReply,
    handleUpdateInbox,
    handleSubmitInboxIntake,
    handleSaveSettings,
    handleSaveNapominka,
    handleToggleNapominka,
    handleToggleIntegraciya,
    handleStartEditOrder,
    handleCancelEditOrder,
    handleStartEditCustomer,
    handleCancelEditCustomer,
    handleStartEditTeamMember,
    handleCancelEditTeamMember,
    handleDeleteOrder,
    handleDeleteCustomer,
    handleDeleteTeamMember,
    handleSelectCustomer,
    refreshSideData: osvezhitSupportDesk,
    refreshActivity: osvezhitAktivnost,
    markActivitySeen: sbrositNovyeSobytiya,
    refreshInbox: handleRefreshInbox,
    refreshTeam: handleRefreshTeam,
  };
}
