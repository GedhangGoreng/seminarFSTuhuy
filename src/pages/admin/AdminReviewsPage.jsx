import { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StarRating from '../../components/shared/StarRating';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getEvents } from '../../services/eventService';
import { deleteReview, getReviews } from '../../services/reviewService';
import { formatShortDate } from '../../utils/formatDate';

export default function AdminReviewsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getEvents({ includeAllStatuses: true }).then(setEvents);
  }, []);

  const loadData = () => {
    setLoading(true);
    getReviews({
      search,
      event_id: eventFilter,
      rating: ratingFilter,
    })
      .then(setReviews)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, eventFilter, ratingFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteReview(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: t('roles.peserta'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.user?.name}</p>
          <p className="text-xs text-slate-500">{formatShortDate(r.created_at, language)}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: t('nav.events'),
      render: (r) => <span className="text-xs font-semibold">{r.event?.title}</span>,
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (r) => <StarRating value={r.rating} readOnly size="sm" />,
    },
    {
      key: 'comment',
      label: t('participant.commentLabel'),
      render: (r) => <p className="max-w-md text-xs leading-relaxed text-slate-700">{r.comment}</p>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.moderateReviews')}</h1>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <Input
            leftIcon={Search}
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:col-span-5">
          <Select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            options={[
              { value: 'all', label: `${t('common.all')} ${t('nav.events')}` },
              ...events.map((ev) => ({ value: String(ev.id), label: ev.title })),
            ]}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            options={[
              { value: 'all', label: t('common.all') },
              { value: '5', label: '5 ★' },
              { value: '4', label: '4 ★' },
              { value: '3', label: '3 ★' },
              { value: '2', label: '2 ★' },
              { value: '1', label: '1 ★' },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={reviews} loading={loading} />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={t('admin.confirmDeleteReview')}
        loading={submitting}
      />
    </div>
  );
}
