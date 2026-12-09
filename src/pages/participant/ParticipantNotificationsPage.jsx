import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  getNotificationsByUser,
  markAllAsRead,
  markAsRead,
} from '../../services/notificationService';
import { formatDateTime } from '../../utils/formatDate';

export default function ParticipantNotificationsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    if (!user?.id) return;
    setLoading(true);
    getNotificationsByUser(user.id)
      .then(setNotifications)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id) => {
    await markAsRead(id);
    loadData();
  };

  const handleMarkAll = async () => {
    await markAllAsRead(user.id);
    loadData();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t('participant.notificationsTitle')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('participant.unreadCount', { count: unreadCount })}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" />
            {t('participant.markAllRead')}
          </Button>
        )}
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={2} />
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title={t('common.noData')} />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${
                n.is_read ? 'bg-white' : 'border-academic-300 bg-academic-50/50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.is_read && <Badge variant="primary">New</Badge>}
                  <h2 className="text-sm font-bold text-slate-900">{n.title}</h2>
                </div>
                <p className="text-sm text-slate-600">{n.message}</p>
                <p className="text-xs text-slate-400">{formatDateTime(n.created_at, language)}</p>
              </div>
              {!n.is_read && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 self-start sm:self-center"
                  onClick={() => handleMarkRead(n.id)}
                >
                  <Check className="h-4 w-4" />
                  {t('participant.markRead')}
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
