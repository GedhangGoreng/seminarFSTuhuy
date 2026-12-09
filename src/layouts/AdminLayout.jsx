import { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  Mic2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/shared/BrandLogo';
import LanguageSwitcher from '../components/shared/LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getNotificationsByUser } from '../services/notificationService';

export default function AdminLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user?.id) return;
    getNotificationsByUser(user.id).then(setNotifications);
  }, [user?.id, location.pathname]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleLogout = async () => {
    await logout();
    toast.info(t('auth.logoutSuccess'));
    navigate('/login');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
    { to: '/admin/events', icon: Calendar, label: t('nav.manageEvents') },
    { to: '/admin/categories', icon: FolderKanban, label: t('nav.manageCategories') },
    { to: '/admin/speakers', icon: Mic2, label: t('nav.manageSpeakers') },
    { to: '/admin/schedules', icon: CalendarClock, label: t('nav.manageSchedules') },
    { to: '/admin/participants', icon: Users, label: t('nav.manageParticipants') },
    { to: '/admin/registrations', icon: ClipboardCheck, label: t('nav.manageRegistrations') },
    { to: '/admin/papers', icon: FileText, label: t('nav.managePapers') },
    { to: '/admin/certificates', icon: Award, label: t('nav.manageCertificates') },
    { to: '/admin/reports', icon: BarChart3, label: t('nav.reports') },
    { to: '/admin/users', icon: ShieldCheck, label: t('nav.manageUsers') },
    { to: '/admin/reviews', icon: MessageSquareWarning, label: t('nav.moderateReviews') },
  ];

  const renderSidebarLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3" aria-label="Admin sidebar">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-academic-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`no-print hidden flex-col border-r border-slate-200 bg-white transition-all duration-200 lg:flex ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-3">
          {!collapsed && <BrandLogo to="/admin/dashboard" />}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className={`rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 ${
              collapsed ? 'mx-auto' : ''
            }`}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderSidebarLinks(false)}

        <div className="border-t border-slate-100 p-3">
          <Link
            to="/"
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            title={t('nav.home')}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t('nav.home')}</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
              <BrandLogo to="/admin/dashboard" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area + Topbar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-xs font-bold uppercase tracking-wider text-academic-700 sm:inline">
              {t('nav.adminPanel')} · {t('brand.faculty')}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher />

            {/* Admin Notification Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                aria-label={t('nav.notifications')}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('nav.notifications')}
                  </p>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">{t('common.noData')}</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-xl border p-2.5 text-xs ${
                            n.is_read
                              ? 'border-slate-100 bg-slate-50 text-slate-600'
                              : 'border-academic-100 bg-academic-50/70 text-slate-800'
                          }`}
                        >
                          <p className="font-bold">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-[11px]">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-academic-700 text-xs font-bold text-white">
                  {user?.name?.[0] || 'A'}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="max-w-[130px] truncate text-xs font-bold text-slate-900">
                    {user?.name}
                  </p>
                  <p className="text-[10px] font-medium text-academic-700">{t('roles.admin')}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-bold text-slate-900">{user?.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Home className="h-3.5 w-3.5" />
                    {t('nav.home')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
