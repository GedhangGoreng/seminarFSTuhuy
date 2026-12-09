import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  CalendarDays,
  ClipboardList,
  FileUp,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/shared/BrandLogo';
import LanguageSwitcher from '../components/shared/LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getNotificationsByUser } from '../services/notificationService';

export default function ParticipantLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    getNotificationsByUser(user.id).then((items) => {
      setUnreadCount(items.filter((n) => !n.is_read).length);
    });
  }, [user?.id, location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info(t('auth.logoutSuccess'));
    navigate('/login');
  };

  const navItems = [
    { to: '/participant/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/events', icon: CalendarDays, label: t('nav.events') },
    { to: '/participant/registrations', icon: ClipboardList, label: t('nav.myRegistrations') },
    { to: '/participant/papers', icon: FileUp, label: t('nav.uploadPaper') },
    { to: '/participant/tickets', icon: Ticket, label: t('nav.eTicket') },
    { to: '/participant/certificates', icon: Award, label: t('nav.certificates') },
    { to: '/participant/history', icon: History, label: t('nav.history') },
    { to: '/participant/profile', icon: User, label: t('nav.profile') },
  ];

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-academic-700 text-white shadow-2xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Navbar (Participant Layout) */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/participant/dashboard" />

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />

            <Link
              to="/participant/notifications"
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label={t('nav.notifications')}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
              <div className="text-right leading-tight">
                <p className="max-w-[150px] truncate text-xs font-bold text-slate-900">
                  {user?.name}
                </p>
                <p className="text-[11px] font-medium text-academic-700">
                  {t('roles.peserta')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                title={t('nav.logout')}
                aria-label={t('nav.logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop secondary horizontal navigation bar */}
        <div className="hidden border-t border-slate-100 bg-slate-50/70 lg:block">
          <nav
            className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8"
            aria-label="Participant navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <div className="mb-3 rounded-xl bg-academic-50 px-3 py-2">
              <p className="text-xs font-bold text-academic-900">{user?.name}</p>
              <p className="text-[11px] text-academic-700">{user?.email}</p>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold ${
                        isActive
                          ? 'bg-academic-700 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
