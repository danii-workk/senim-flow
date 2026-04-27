import type { UserRole } from "@prisma/client";
import type { AppSection } from "@/lib/senim-data";

const roleWeight: Record<UserRole, number> = {
  SELLER: 1,
  MANAGER: 2,
  ADMIN: 3,
};

export function roleLabel(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "MANAGER":
      return "Manager";
    case "SELLER":
      return "Seller";
  }
}

export function canUseAdminDesk(role: UserRole) {
  return roleWeight[role] >= roleWeight.MANAGER;
}

export function canManageIntegrations(role: UserRole) {
  return roleWeight[role] >= roleWeight.MANAGER;
}

export function canManageSettings(role: UserRole) {
  return role === "ADMIN";
}

export function canManageTeam(role: UserRole) {
  return role === "ADMIN";
}

export function canDeleteCustomers(role: UserRole) {
  return roleWeight[role] >= roleWeight.MANAGER;
}

export function canAccessAssignedRole(currentRole: UserRole, assignedRole: UserRole) {
  return roleWeight[currentRole] >= roleWeight[assignedRole];
}

export function getVisibleInboxRoles(role: UserRole): UserRole[] {
  if (role === "ADMIN") return ["ADMIN", "MANAGER", "SELLER"];
  if (role === "MANAGER") return ["MANAGER", "SELLER"];
  return ["SELLER"];
}

export function canUseSection(role: UserRole, section: AppSection) {
  if (section === "team") return canManageTeam(role);
  if (section === "admin") return canUseAdminDesk(role);
  if (section === "integrations") return canManageIntegrations(role);
  if (section === "trust") return roleWeight[role] >= roleWeight.MANAGER;
  return true;
}
