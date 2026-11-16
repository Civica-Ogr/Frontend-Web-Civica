import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleBadgeLabel, isStaffRole, isSupervisorRole } from '../../utils/roles';
import {
  LucideIcon,
  ShieldAlert,
  BarChart3,
  ClipboardCheck,
  Home,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  FolderOpen,
  PlusCircle,
  Search,
  X,
} from 'lucide-react';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon | React.ComponentType<{ size?: number; className?: string }>;
  badge?: number | string;
  badgeVariant?: 'default' | 'amber' | 'rose' | 'emerald' | 'cyan' | 'indigo';
}

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  badgeLabel: string;
  navItems: SidebarNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const BADGE_CLASSES: Record<NonNullable<SidebarNavItem['badgeVariant']>, string> = {
  default: 'bg-slate-100 text-slate-700',
  amber: 'bg-amber-100 text-amber-800',
  rose: 'bg-rose-100 text-rose-800',
  emerald: 'bg-emerald-100 text-emerald-800',
  cyan: 'bg-cyan-100 text-cyan-800',
  indigo: 'bg-indigo-100 text-indigo-800',
};

const SIDEBAR_OPEN_KEY = 'civica_sidebar_open';
let savedSidebarScrollTop = 0;

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  badgeLabel,
  navItems,
  activeNavId,
  onSelectNav,
  headerActions,
  children,
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(() => {
    return sessionStorage.getItem(SIDEBAR_OPEN_KEY) !== 'false';
  });
  const desktopSidebarScrollRef = useRef<HTMLDivElement>(null);

  const toggleDesktopSidebar = (open: boolean) => {
    if (!open && desktopSidebarScrollRef.current) {
      savedSidebarScrollTop = desktopSidebarScrollRef.current.scrollTop;
    }
    setDesktopSidebarOpen(open);
    sessionStorage.setItem(SIDEBAR_OPEN_KEY, String(open));
  };

  const persistSidebarScroll = () => {
    if (desktopSidebarScrollRef.current) {
      savedSidebarScrollTop = desktopSidebarScrollRef.current.scrollTop;
    }
  };

  useLayoutEffect(() => {
    const container = desktopSidebarScrollRef.current;
    if (!container || !desktopSidebarOpen) return;

    if (savedSidebarScrollTop > 0) {
      container.scrollTop = savedSidebarScrollTop;
    } else {
      const activeEl = container.querySelector('[data-sidebar-active="true"]');
      if (activeEl instanceof HTMLElement) {
        activeEl.scrollIntoView({ block: 'nearest' });
        savedSidebarScrollTop = container.scrollTop;
      }
    }
  }, [location.pathname, desktopSidebarOpen]);

  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN';
  const isResponsable = user?.role === 'ROLE_RESPONSABLE';
  const isSupervisor = isSupervisorRole(user?.role);
  const isStaff = isStaffRole(user?.role);
  const isOnSettings = location.pathname.startsWith('/parametres');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const spaceLinks = isStaff
    ? [
        ...(isSuperAdmin
          ? [
              {
                to: '/admin/dashboard',
                label: 'Administration Principale',
                icon: ShieldAlert,
                matchPrefix: '/admin',
              },
            ]
          : []),
        ...(isSupervisor
          ? [
              {
                to: '/responsable/dashboard',
                label: isResponsable ? 'Supervision Organisation' : 'Supervision Service',
                icon: BarChart3,
                matchPrefix: '/responsable',
              },
            ]
          : []),
        ...(!isSuperAdmin
          ? [
              {
                to: '/agent/dashboard',
                label: 'Instruction Dossiers',
                icon: ClipboardCheck,
                matchPrefix: '/agent',
              },
            ]
          : []),
      ]
    : [
        {
          to: '/mes-dossiers',
          label: 'Mes dossiers',
          icon: FolderOpen,
          matchPrefix: '/mes-dossiers',
        },
        {
          to: '/deposer',
          label: 'Nouvelle démarche',
          icon: PlusCircle,
          matchPrefix: '/deposer',
        },
        {
          to: '/suivi',
          label: 'Suivre un dossier',
          icon: Search,
          matchPrefix: '/suivi',
        },
      ];

  const identitySubLabel = user?.serviceNom
    ? `${user.serviceNom}${user.organisationNom ? ` · ${user.organisationNom}` : ''}`
    : user?.organisationNom
    ? `${user.organisationNom} (Organisation)`
    : isStaff
    ? 'Administration Centrale'
    : 'Compte Usager / Citoyen';

  const renderSidebarContent = (onCloseMobile?: () => void) => (
    <div className="flex flex-col h-full">
      {/* Identité / Service dans le sidebar */}
      <div className="p-4 border-b border-slate-100 space-y-2 bg-slate-50/70">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-900">
            {getRoleBadgeLabel(user?.role)}
          </span>
          {onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 lg:hidden"
              aria-label="Fermer le menu latéral"
            >
              <X size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => toggleDesktopSidebar(false)}
              title="Fermer le menu latéral"
              aria-label="Fermer le menu latéral"
              className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 transition-colors"
            >
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>
        <div>
          <div className="text-sm font-bold text-slate-900 truncate">
            {user?.prenom} {user?.nom}
          </div>
          <div className="text-[11px] text-slate-500 truncate" title={identitySubLabel}>
            {identitySubLabel}
          </div>
        </div>
      </div>

      {/* Sections internes du tableau de bord */}
      <div
        ref={onCloseMobile ? undefined : desktopSidebarScrollRef}
        onScroll={
          onCloseMobile
            ? undefined
            : (e) => {
                savedSidebarScrollTop = e.currentTarget.scrollTop;
              }
        }
        className="p-3 space-y-1 flex-1 overflow-y-auto"
      >
        <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Navigation interne
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNavId === item.id;
          const badgeStyle = BADGE_CLASSES[item.badgeVariant || 'default'];

          return (
            <button
              key={item.id}
              type="button"
              data-sidebar-active={isActive ? 'true' : undefined}
              onClick={() => {
                if (!onCloseMobile) persistSidebarScroll();
                onSelectNav(item.id);
                window.scrollTo(0, 0);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    isActive ? 'bg-white/20 text-white' : badgeStyle
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Changement d'espace métier ou accès citoyen */}
        {(isSuperAdmin || isResponsable || isOnSettings) && spaceLinks.length > 0 && (
          <div className="pt-5 mt-4 border-t border-slate-100 space-y-1">
            <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {isStaff ? 'Espaces métier' : 'Espace citoyen'}
            </div>
            {spaceLinks.map((sp) => {
              const Icon = sp.icon;
              const isCurrentSpace = location.pathname.startsWith(sp.matchPrefix);
              return (
                <Link
                  key={sp.to}
                  to={sp.to}
                  data-sidebar-active={isCurrentSpace ? 'true' : undefined}
                  onClick={() => {
                    if (!onCloseMobile) persistSidebarScroll();
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isCurrentSpace
                      ? 'bg-indigo-50 text-indigo-900 border border-indigo-200/70'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span className="truncate">{sp.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Pied de sidebar */}
      <div className="p-3 border-t border-slate-100 space-y-1 bg-slate-50/50">
        <Link
          to="/parametres"
          onClick={() => {
            if (!onCloseMobile) persistSidebarScroll();
            if (onCloseMobile) onCloseMobile();
          }}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
            isOnSettings
              ? 'bg-blue-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Settings size={15} />
          <span>Paramètres du profil</span>
        </Link>
        <Link
          to="/"
          onClick={() => onCloseMobile && onCloseMobile()}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <Home size={15} />
          <span>Portail public</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut size={15} />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );

  const activeItem = navItems.find((n) => n.id === activeNavId);

  return (
    <div className="flex min-h-[calc(100vh-68px)] bg-slate-50">
      {/* Sidebar Desktop fixe / sticky (fermable et rouvrable) */}
      {desktopSidebarOpen && (
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0 bg-white border-r border-slate-200 sticky top-[68px] h-[calc(100vh-68px)]">
          {renderSidebarContent()}
        </aside>
      )}

      {/* Drawer Sidebar Mobile */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10">
            {renderSidebarContent(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Contenu Principal */}
      <div className="flex-1 min-w-0">
        {/* Barre desktop pour rouvrir le sidebar lorsqu'il est fermé */}
        {!desktopSidebarOpen && (
          <div className="hidden lg:flex bg-white border-b border-slate-200 px-6 py-2 items-center justify-between sticky top-[68px] z-20">
            <button
              type="button"
              onClick={() => toggleDesktopSidebar(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-900 text-slate-800 text-xs font-bold border border-slate-200 transition-colors"
            >
              <PanelLeftOpen size={16} />
              <span>Ouvrir le menu : {activeItem?.label || 'Tableau de bord'}</span>
            </button>
            <span className="text-[11px] font-semibold text-slate-500">{badgeLabel}</span>
          </div>
        )}

        {/* Barre mobile d'ouverture du sidebar */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between sticky top-[68px] z-30">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            <PanelLeftOpen size={16} />
            <span>Menu : {activeItem?.label || 'Tableau de bord'}</span>
          </button>
          <span className="text-[11px] font-semibold text-slate-500">{badgeLabel}</span>
        </div>

        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* En-tête du tableau de bord */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-white/10 border border-white/15 rounded-full text-[11px] font-semibold text-blue-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  {badgeLabel}
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">{title}</h1>
                {subtitle && <p className="text-xs sm:text-sm text-blue-200">{subtitle}</p>}
              </div>
              {headerActions && <div className="shrink-0">{headerActions}</div>}
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
