import { useEffect, useState } from 'react';
import {
  AlarmClock,
  Award,
  Bell,
  CalendarCheck2,
  ClipboardList,
  Clock,
  MapPin,
  Ticket,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/shared/StatusBadge';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getCertificatesByUser } from '../../services/certificateService';
import { getNotificationsByUser } from '../../services/notificationService';
import { getRegistrationsByUser } from '../../services/registrationService';
import { daysUntil, formatDate, formatShortDate, formatTimeRange } from '../../utils/formatDate';

export default function ParticipantDashboardPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [registrations, setRegistrations] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    Promise.all([
      getRegistrationsByUser(user.id),
      getCertificatesByUser(user.id),
      getNotificationsByUser(user.id),
    ])
      .then(([regs, certs, notifs]) => {
        if (!active) return;
        setRegistrations(regs);
        setCertificates(certs);
        setNotifications(notifs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const approvedCount = registrations.filter((r) => r.status === 'approved').length;
  const pendingCount = registrations.filter((r) => r.status === 'pending').length;

  // Nearest upcoming approved event
  const todayStr = new Date().toISOString().slice(0, 10);
  const upcomingApproved = registrations
    .filter((r) => r.status === 'approved' && r.event && r.event.event_date >= todayStr && r.event.status !== 'completed')
    .sort((a, b) => a.event.event_date.localeCompare(b.event.event_date));
  const nearest = upcomingApproved[0] || null;
  const nearestDays = nearest ? daysUntil(nearest.event.event_date) : null;

  const kpis = [
    {
      label: t('participant.joinedEvents'),
      value: registrations.length,
      icon: ClipboardList,
      color: 'bg-academic-50 text-academic-700',
    },
    {
      label: t('participant.approvedRegs'),
      value: approvedCount,
      icon: CalendarCheck2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: t('participant.pendingRegs'),
      value: pendingCount,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: t('participant.certificatesEarned'),
      value: certificates.length,
      icon: Award,
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t('participant.welcome', { name: user?.name })}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t('participant.dashboardDesc')}</p>
        </div>
        <Link to="/events">
          <Button>{t('public.exploreEvents')}</Button>
        </Link>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <Card key={k.label} className="flex items-center gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${k.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{k.value}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Nearest Reminder + Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Nearest Upcoming Event Reminder */}
          <Card className="border-academic-200 bg-gradient-to-br from-white to-academic-50/40">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <AlarmClock className="h-5 w-5 text-academic-700" />
                {t('participant.nearestReminder')}
              </h2>
              {nearest && nearestDays !== null && (
                <Badge variant={nearestDays <= 1 ? 'warning' : 'primary'}>
                  {nearestDays === 0
                    ? t('participant.today')
                    : nearestDays === 1
                    ? t('participant.tomorrow')
                    : t('participant.daysLeft', { days: nearestDays })}
                </Badge>
              )}
            </div>

            {nearest ? (
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <h3 className="text-base font-bold text-slate-900">{nearest.event.title}</h3>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <p>
                    <strong>{t('common.date')}:</strong> {formatDate(nearest.event.event_date, language)} (
                    {formatTimeRange(nearest.event.start_time, nearest.event.end_time)})
                  </p>
                  <p className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {nearest.event.location}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to={`/participant/tickets/${nearest.id}`}>
                    <Button size="sm">
                      <Ticket className="h-4 w-4" />
                      {t('nav.eTicket')}
                    </Button>
                  </Link>
                  <Link to={`/events/${nearest.event.id}`}>
                    <Button size="sm" variant="secondary">
                      {t('common.detail')}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">{t('participant.noUpcomingEvent')}</p>
            )}
          </Card>

          {/* Latest Registrations */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {t('participant.latestRegistrations')}
              </h2>
              <Link
                to="/participant/registrations"
                className="text-xs font-semibold text-academic-700 hover:underline"
              >
                {t('common.view')} →
              </Link>
            </div>
            {registrations.length === 0 ? (
              <p className="text-sm text-slate-500">{t('common.noData')}</p>
            ) : (
              <div className="space-y-3">
                {registrations.slice(0, 4).map((reg) => (
                  <div
                    key={reg.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {reg.event?.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatShortDate(reg.event?.event_date, language)}
                      </p>
                    </div>
                    <StatusBadge status={reg.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Notifications Preview */}
        <div className="lg:col-span-5">
          <Card className="h-full">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Bell className="h-5 w-5 text-academic-700" />
                {t('participant.recentNotifications')}
              </h2>
              <Link
                to="/participant/notifications"
                className="text-xs font-semibold text-academic-700 hover:underline"
              >
                {t('participant.viewAllNotifications')}
              </Link>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500">{t('common.noData')}</p>
            ) : (
              <div className="space-y-2.5">
                {notifications.slice(0, 5).map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 ${
                      n.is_read
                        ? 'border-slate-100 bg-slate-50/60'
                        : 'border-academic-200 bg-academic-50/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{n.title}</p>
                      {!n.is_read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-academic-600" />}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
