"use client";

import Link from "next/link";

type LoginFormState = {
  email: string;
  password: string;
};

type AuthScreenProps = {
  form: LoginFormState;
  error: string;
  isLoggingIn: boolean;
  onChange: (next: LoginFormState) => void;
  onSubmit: () => void | Promise<void>;
};

const advantages = [
  "Отдельная очередь задач, отдельные inbox-ы сообщений и отдельный admin desk.",
  "Реальные роли admin / manager / seller с серверной сессией и проверкой прав.",
  "PostgreSQL, Prisma, клиентский портал и support-цепочка уже в одном продукте.",
  "Swagger / OpenAPI и LAN-режим запуска для локальной команды и демо по IP.",
];

const demoAccounts = [
  {
    role: "Admin",
    email: "founder@senimflow.kz",
    password: "SenimFlow2026!",
    note: "Полный доступ ко всем разделам, настройкам и admin desk.",
  },
  {
    role: "Manager",
    email: "manager@senimflow.kz",
    password: "ManagerFlow2026!",
    note: "Работает с интеграциями, support и manager/seller inbox-ами.",
  },
  {
    role: "Seller",
    email: "seller@senimflow.kz",
    password: "SellerFlow2026!",
    note: "Видит свои продажи, клиентов, очередь и seller inbox-ы.",
  },
];

export function AuthScreen({
  form,
  error,
  isLoggingIn,
  onChange,
  onSubmit,
}: AuthScreenProps) {
  return (
    <main className="min-h-screen px-4 py-6 md:px-6 md:py-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="panel-card rounded-[32px] p-6 md:p-8">
          <span className="theme-pill">Senim Flow · Stage 10</span>
          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">
            Рабочая система для заказов, клиентов, поддержки и командных ролей.
          </h1>
          <p className="section-caption mt-4 max-w-3xl text-sm md:text-base">
            Сейчас это уже не просто seller dashboard. Внутри есть отдельные роли, диалоговые
            inbox-ы, клиентский режим сайта, support workflow и серверная модель на PostgreSQL.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
              href="/api-docs"
            >
              Swagger / API docs
            </Link>
            <Link
              className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
              href="/client"
            >
              Клиентский режим
            </Link>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {advantages.map((point) => (
              <div key={point} className="panel-card-strong rounded-2xl p-4 text-sm font-medium">
                {point}
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3">
            {demoAccounts.map((account) => (
              <button
                key={account.role}
                className="rounded-2xl border border-[var(--line)] p-4 text-left transition hover:border-[var(--line-strong)]"
                type="button"
                onClick={() => onChange({ email: account.email, password: account.password })}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                    {account.role}
                  </span>
                  <span className="text-sm font-semibold">{account.email}</span>
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">{account.note}</p>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Пароль: {account.password}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="panel-hero rounded-[32px] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-white/70">Вход в Senim Flow</p>
          <h2 className="mt-4 text-2xl font-semibold md:text-3xl">
            Открой рабочую панель своей роли
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/75">
            После входа система покажет именно тот контур, который доступен текущей роли:
            seller, manager или admin.
          </p>

          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-white/80">Email</span>
              <input
                className="theme-field rounded-2xl px-4 py-3"
                type="email"
                placeholder="founder@senimflow.kz"
                value={form.email}
                onChange={(event) => onChange({ ...form, email: event.target.value })}
              />
            </label>

            <label className="grid gap-2 text-sm">
              <span className="font-medium text-white/80">Пароль</span>
              <input
                className="theme-field rounded-2xl px-4 py-3"
                type="password"
                placeholder="Введите пароль"
                value={form.password}
                onChange={(event) => onChange({ ...form, password: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void onSubmit();
                }}
              />
            </label>

            <button
              className="bubble-button theme-button-primary rounded-full px-4 py-3 text-sm font-semibold"
              type="button"
              onClick={() => void onSubmit()}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Входим..." : "Открыть панель"}
            </button>

            {error ? (
              <p className="rounded-2xl bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
                {error}
              </p>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white/75">
                <p className="font-semibold text-white">Быстрый старт</p>
                <p className="mt-1">Можно просто нажать на любую демо-роль слева, и форма заполнится сама.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
