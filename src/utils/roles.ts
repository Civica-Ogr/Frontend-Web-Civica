import { Role } from '../types';

export const ROLE_LABELS: Record<Role, string> = {
  ROLE_CITOYEN: 'Citoyen / Usager',
  ROLE_AGENT: 'Agent Administratif',
  ROLE_SOUS_RESPONSABLE: 'Sous-Responsable de Service',
  ROLE_RESPONSABLE: "Responsable d'Organisation",
  ROLE_SUPER_ADMIN: 'Administrateur Principal',
};

export const ROLE_BADGE_LABELS: Record<Role, string> = {
  ROLE_CITOYEN: 'CITOYEN',
  ROLE_AGENT: 'AGENT',
  ROLE_SOUS_RESPONSABLE: 'SOUS-RESPONSABLE',
  ROLE_RESPONSABLE: 'RESPONSABLE ORG',
  ROLE_SUPER_ADMIN: 'SUPER ADMIN',
};

export const isStaffRole = (role?: Role | null): boolean =>
  role === 'ROLE_AGENT' ||
  role === 'ROLE_SOUS_RESPONSABLE' ||
  role === 'ROLE_RESPONSABLE' ||
  role === 'ROLE_SUPER_ADMIN';

export const isSupervisorRole = (role?: Role | null): boolean =>
  role === 'ROLE_RESPONSABLE' || role === 'ROLE_SOUS_RESPONSABLE';

export const getRoleLabel = (role?: Role | null): string =>
  (role && ROLE_LABELS[role]) || (role ? role.replace('ROLE_', '').replace(/_/g, ' ') : '');

export const getRoleBadgeLabel = (role?: Role | null): string =>
  (role && ROLE_BADGE_LABELS[role]) || (role ? role.replace('ROLE_', '').replace(/_/g, ' ') : '');

export const getDefaultDashboardRoute = (role?: Role | string | null): string => {
  switch (role) {
    case 'ROLE_SUPER_ADMIN':
      return '/admin/dashboard';
    case 'ROLE_RESPONSABLE':
    case 'ROLE_SOUS_RESPONSABLE':
      return '/responsable/dashboard';
    case 'ROLE_AGENT':
      return '/agent/dashboard';
    default:
      return '/mes-dossiers';
  }
};

