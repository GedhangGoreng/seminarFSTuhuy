import { useState } from 'react';
import { LogOut, Menu, X, LayoutDashboard, Mail, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/shared/BrandLogo';
import LanguageSwitcher from '../components/shared/LanguageSwitcher';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PublicLayout() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info(t('auth.logoutSuccess'));
    navigate('/');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-academic-50 text-academic-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              {t('nav.events')}
            </NavLink>
            <NavLink to="/speakers" className={navLinkClass}>
              {t('nav.speakers')}
            </NavLink>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link to={isAdmin ? '/admin/dashboard' : '/participant/dashboard'}>
                  <Button size="sm" variant="outlinePrimary">
                    <LayoutDashboard className="h-4 w-4" />
                    {isAdmin ? t('nav.adminPanel') : t('nav.participantPortal')}
                  </Button>
                </Link>
                <Button size="sm" variant="ghost" onClick={handleLogout} title={t('nav.logout')}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button size="sm" variant="secondary">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary">
                    {t('nav.register')}
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                {t('nav.home')}
              </NavLink>
              <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                {t('nav.events')}
              </NavLink>
              <NavLink to="/speakers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                {t('nav.speakers')}
              </NavLink>
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <>
                    <p className="px-2 text-xs font-medium text-slate-500">{user?.name}</p>
                    <Link
                      to={isAdmin ? '/admin/dashboard' : '/participant/dashboard'}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Button className="w-full" size="sm">
                        <LayoutDashboard className="h-4 w-4" />
                        {isAdmin ? t('nav.adminPanel') : t('nav.participantPortal')}
                      </Button>
                    </Link>
                    <Button variant="secondary" size="sm" className="w-full" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                      {t('nav.logout')}
                    </Button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" size="sm" className="w-full">
                        {t('nav.login')}
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button size="sm" className="w-full">
                        {t('nav.register')}
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="no-print border-t border-slate-200 bg-academic-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <BrandLogo to="/" dark />
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {t('public.footerDesc')}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                {t('public.footerQuickLinks')}
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/events" className="hover:text-white">
                    {t('nav.events')}
                  </Link>
                </li>
                <li>
                  <Link to="/speakers" className="hover:text-white">
                    {t('nav.speakers')}
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white">
                    {t('nav.login')}
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-white">
                    {t('nav.register')}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                {t('public.footerContact')}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-academic-400" />
                  <span>Gedung Fakultas Sains &amp; Teknologi Lt. 1, Jl. Kampus Akademik No. 1</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-academic-400" />
                  <span>simposium@fst.ac.id</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-academic-400" />
                  <span>(0341) 551-354 ext. 210</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            {t('public.footerCopyright', { year: new Date().getFullYear() })}
          </div>
        </div>
      </footer>
    </div>
  );
}
