"use client";

import { AuthScreen } from "@/components/senim/auth-screen";
import { AppShell } from "@/components/senim/app-shell";
import { useSenimPanel } from "@/hooks/use-senim-panel";

export default function Home() {
  const panel = useSenimPanel();

  if (panel.authState === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="panel-card rounded-[28px] px-8 py-10 text-center">
          <p className="text-sm text-[var(--muted)]">Проверяем сессию Senim Flow...</p>
        </div>
      </main>
    );
  }

  if (panel.authState === "unauthenticated") {
    return (
      <AuthScreen
        form={panel.loginForm}
        error={panel.loginError}
        isLoggingIn={panel.isLoggingIn}
        onChange={panel.setLoginForm}
        onSubmit={panel.handleLogin}
      />
    );
  }

  return (
    <AppShell
      user={panel.user}
      orders={panel.orders}
      customers={panel.customers}
      analytics={panel.analytics}
      integrations={panel.integrations}
      followUps={panel.followUps}
      kasaniya={panel.kasaniya}
      obrasheniya={panel.obrasheniya}
      inboxThreads={panel.inboxThreads}
      teamMembers={panel.teamMembers}
      auditLogs={panel.auditLogs}
      newActivityCount={panel.newActivityCount}
      settingsForm={panel.settingsForm}
      napominkaForm={panel.napominkaForm}
      kasanieForm={panel.kasanieForm}
      teamForm={panel.teamForm}
      intakeForm={panel.intakeForm}
      orderForm={panel.orderForm}
      customerForm={panel.customerForm}
      ordersFilters={panel.ordersFilters}
      customersFilters={panel.customersFilters}
      adminFilters={panel.adminFilters}
      editingOrderId={panel.editingOrderId}
      editingCustomerId={panel.editingCustomerId}
      editingTeamMemberId={panel.editingTeamMemberId}
      selectedCustomerId={panel.selectedCustomerId}
      isBootstrapping={panel.isBootstrapping}
      isRefreshingLists={panel.isRefreshingLists}
      isRefreshingActivity={panel.isRefreshingActivity}
      bootstrapError={panel.bootstrapError}
      feedback={panel.feedback}
      isSavingOrder={panel.isSavingOrder}
      isSavingCustomer={panel.isSavingCustomer}
      isSavingSettings={panel.isSavingSettings}
      isSavingNapominka={panel.isSavingNapominka}
      isSavingKasanie={panel.isSavingKasanie}
      isSavingTeamMember={panel.isSavingTeamMember}
      isSubmittingIntake={panel.isSubmittingIntake}
      pendingNapominkaId={panel.pendingNapominkaId}
      pendingIntegraciyaId={panel.pendingIntegraciyaId}
      pendingStatusOrderId={panel.pendingStatusOrderId}
      pendingDeleteOrderId={panel.pendingDeleteOrderId}
      pendingDeleteCustomerId={panel.pendingDeleteCustomerId}
      pendingDeleteTeamMemberId={panel.pendingDeleteTeamMemberId}
      pendingObrashenieId={panel.pendingObrashenieId}
      pendingInboxId={panel.pendingInboxId}
      onOrderFormChange={panel.handleOrderFormChange}
      onCustomerFormChange={panel.handleCustomerFormChange}
      onTeamFormChange={panel.handleTeamFormChange}
      onIntakeFormChange={panel.handleIntakeFormChange}
      onOrdersFilterChange={panel.handleOrdersFilterChange}
      onCustomersFilterChange={panel.handleCustomersFilterChange}
      onAdminFilterChange={panel.handleAdminFilterChange}
      onSettingsFormChange={panel.handleSettingsFormChange}
      onNapominkaFormChange={panel.handleNapominkaFormChange}
      onKasanieFormChange={panel.handleKasanieFormChange}
      onCreateOrder={panel.handleCreateOrder}
      onSaveCustomer={panel.handleSaveCustomer}
      onSaveTeamMember={panel.handleSaveTeamMember}
      onSaveSettings={panel.handleSaveSettings}
      onSaveNapominka={panel.handleSaveNapominka}
      onSaveKasanie={panel.handleSaveKasanie}
      onSaveObrashenie={panel.handleUpdateObrashenie}
      onSendInboxReply={panel.handleSendInboxReply}
      onUpdateInbox={panel.handleUpdateInbox}
      onSubmitIntake={panel.handleSubmitInboxIntake}
      onToggleNapominka={panel.handleToggleNapominka}
      onToggleIntegraciya={panel.handleToggleIntegraciya}
      onStartEditOrder={panel.handleStartEditOrder}
      onCancelEditOrder={panel.handleCancelEditOrder}
      onStartEditCustomer={panel.handleStartEditCustomer}
      onCancelEditCustomer={panel.handleCancelEditCustomer}
      onStartEditTeamMember={panel.handleStartEditTeamMember}
      onCancelEditTeamMember={panel.handleCancelEditTeamMember}
      onDeleteOrder={panel.handleDeleteOrder}
      onDeleteCustomer={panel.handleDeleteCustomer}
      onDeleteTeamMember={panel.handleDeleteTeamMember}
      onSelectCustomer={panel.handleSelectCustomer}
      onStatusChange={panel.handleStatusChange}
      onRefreshActivity={panel.refreshActivity}
      onMarkActivitySeen={panel.markActivitySeen}
      onLogout={panel.handleLogout}
    />
  );
}
