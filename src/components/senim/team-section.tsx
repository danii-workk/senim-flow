"use client";

import { roleLabel } from "@/lib/senim-access";
import { TeamMemberFormState, TeamMemberProfile, formatDateTime } from "@/lib/senim-data";

type TeamSectionProps = {
  ownerName: string;
  ownerEmail: string;
  members: TeamMemberProfile[];
  teamForm: TeamMemberFormState;
  editingTeamMemberId: string | null;
  isSavingTeamMember: boolean;
  pendingDeleteTeamMemberId: string | null;
  onTeamFormChange: <K extends keyof TeamMemberFormState>(
    key: K,
    value: TeamMemberFormState[K],
  ) => void;
  onSaveTeamMember: () => void;
  onStartEditTeamMember: (member: TeamMemberProfile) => void;
  onCancelEditTeamMember: () => void;
  onDeleteTeamMember: (teamMemberId: string) => void;
};

export function TeamSection({
  ownerName,
  ownerEmail,
  members,
  teamForm,
  editingTeamMemberId,
  isSavingTeamMember,
  pendingDeleteTeamMemberId,
  onTeamFormChange,
  onSaveTeamMember,
  onStartEditTeamMember,
  onCancelEditTeamMember,
  onDeleteTeamMember,
}: TeamSectionProps) {
  return (
    <div className="grid gap-4 2xl:grid-cols-[0.95fr_1.05fr]">
      <div className="grid gap-4">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <p className="text-sm text-[var(--muted)]">Владелец магазина</p>
          <h2 className="mt-2 text-xl font-semibold">{ownerName}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{ownerEmail}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
              Admin
            </span>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
              Полный доступ
            </span>
          </div>
          <p className="section-caption mt-4">
            Команда нужна, чтобы разделить поддержку, продажи и входящие каналы без общего пароля на
            весь магазин.
          </p>
        </div>

        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">Новый участник</p>
              <h2 className="text-xl font-semibold">
                {editingTeamMemberId ? "Редактирование роли" : "Добавить в команду"}
              </h2>
            </div>
            <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
              {members.length} в команде
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Имя</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={teamForm.name}
                onChange={(event) => onTeamFormChange("name", event.target.value)}
                placeholder="Например, Aigerim Support"
                disabled={isSavingTeamMember}
              />
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Email</span>
              <input
                className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                value={teamForm.email}
                onChange={(event) => onTeamFormChange("email", event.target.value)}
                placeholder="manager@senimflow.kz"
                disabled={isSavingTeamMember}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Роль</span>
                <select
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  value={teamForm.role}
                  onChange={(event) =>
                    onTeamFormChange("role", event.target.value as TeamMemberFormState["role"])
                  }
                  disabled={isSavingTeamMember}
                >
                  <option value="SELLER">Seller</option>
                  <option value="MANAGER">Manager</option>
                </select>
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">
                  {editingTeamMemberId ? "Новый пароль" : "Пароль"}
                </span>
                <input
                  className="rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500"
                  value={teamForm.password}
                  onChange={(event) => onTeamFormChange("password", event.target.value)}
                  placeholder={editingTeamMemberId ? "Оставьте пустым, чтобы не менять" : "Минимум 1 символ"}
                  disabled={isSavingTeamMember}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className="bubble-button rounded-full bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                type="button"
                onClick={onSaveTeamMember}
                disabled={isSavingTeamMember}
              >
                {isSavingTeamMember
                  ? "Сохраняем..."
                  : editingTeamMemberId
                    ? "Сохранить изменения"
                    : "Добавить участника"}
              </button>

              {editingTeamMemberId ? (
                <button
                  className="bubble-button theme-button-secondary rounded-full px-4 py-2.5 text-sm font-semibold"
                  type="button"
                  onClick={onCancelEditTeamMember}
                  disabled={isSavingTeamMember}
                >
                  Отменить
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-[var(--muted)]">Команда магазина</p>
            <h2 className="text-xl font-semibold">Роли и доступы</h2>
          </div>
          <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">
            {members.length} аккаунтов
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {members.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/75 p-4 text-sm text-[var(--muted)]">
              Команда пока пустая. Можно создать отдельный аккаунт для менеджера или продавца, чтобы не
              работать всем под одним логином.
            </div>
          ) : (
            members.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl border border-[var(--line)] bg-white/75 p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold">{member.name}</p>
                      <span className="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-semibold text-sky-800">
                        {roleLabel(member.role)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">{member.email}</p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Создан: {formatDateTime(member.createdAt)} · Обновлен: {formatDateTime(member.updatedAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      className="bubble-button theme-button-secondary rounded-full px-4 py-2 text-sm font-semibold"
                      type="button"
                      onClick={() => onStartEditTeamMember(member)}
                    >
                      Изменить
                    </button>
                    <button
                      className="bubble-button rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
                      type="button"
                      onClick={() => onDeleteTeamMember(member.id)}
                      disabled={pendingDeleteTeamMemberId === member.id}
                    >
                      {pendingDeleteTeamMemberId === member.id ? "Удаляем..." : "Удалить"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
