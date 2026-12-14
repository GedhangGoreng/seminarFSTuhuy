import { useEffect, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FileUpload from '../../components/ui/FileUpload';
import Input, { Textarea } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import {
  createEvent,
  deleteEvent,
  getCategories,
  getEvents,
  updateEvent,
} from '../../services/eventService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatShortDate, formatTimeRange } from '../../utils/formatDate';

export default function AdminEventsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const pageSize = 7;
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [posterData, setPosterData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  const isOnlineWatch = watch('is_online');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getEvents({
        includeAllStatuses: true,
        search,
        category_id: categoryFilter,
        status: statusFilter,
        page: currentPage,
        limit: pageSize,
        paginate: true,
      }),
      getCategories(),
    ])
      .then(([evRes, catList]) => {
        setEvents(evRes.items);
        setMeta(evRes.meta);
        setCategories(catList);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, categoryFilter, statusFilter, currentPage]);

  const totalPages = meta.totalPages || 1;
  const totalItems = meta.total || 0;
  const paginatedItems = events;

  const openCreate = () => {
    setEditing(null);
    setPosterData(null);
    reset({
      title: '',
      theme: '',
      description: '',
      category_id: categories[0]?.id ? String(categories[0].id) : '1',
      event_date: new Date().toISOString().slice(0, 10),
      start_time: '08:30',
      end_time: '15:30',
      location: '',
      is_online: false,
      meeting_url: '',
      fee: 0,
      quota: 150,
      status: 'published',
    });
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    setPosterData(null);
    reset({
      title: ev.title,
      theme: ev.theme,
      description: ev.description,
      category_id: String(ev.category_id),
      event_date: ev.event_date,
      start_time: ev.start_time,
      end_time: ev.end_time,
      location: ev.location,
      is_online: Boolean(ev.is_online),
      meeting_url: ev.meeting_url || '',
      fee: ev.fee,
      quota: ev.quota,
      status: ev.status,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        posterFile: posterData?.file || undefined,
      };
      if (editing) {
        await updateEvent(editing.id, payload);
        toast.success(t('common.save'));
      } else {
        await createEvent(payload);
        toast.success(t('common.create'));
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteEvent(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: t('admin.eventTitle'),
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.poster} alt={row.title} className="h-11 w-16 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 max-w-xs">
            <p className="truncate font-bold text-slate-900">{row.title}</p>
            <p className="truncate text-xs text-slate-500">
              {row.category ? (language === 'en' ? row.category.name_en : row.category.name_id) : '-'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      label: t('common.date'),
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <p className="font-semibold text-slate-800">{formatShortDate(row.event_date, language)}</p>
          <p className="text-slate-500">{formatTimeRange(row.start_time, row.end_time)}</p>
        </div>
      ),
    },
    {
      key: 'fee',
      label: t('common.fee'),
      render: (row) => (
        <span className="whitespace-nowrap text-xs font-bold text-slate-800">
          {formatCurrency(row.fee, language)}
        </span>
      ),
    },
    {
      key: 'quota',
      label: t('common.quota'),
      render: (row) => (
        <span className="text-xs font-semibold">
          {row.registered_count} / {row.quota}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('common.status'),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageEvents')}</h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('common.create')}
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <Input
            leftIcon={Search}
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: t('public.allCategories') },
              ...categories.map((c) => ({
                value: String(c.id),
                label: language === 'en' ? c.name_en : c.name_id,
              })),
            ]}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'published', label: t('status.published') },
              { value: 'draft', label: t('status.draft') },
              { value: 'completed', label: t('status.completed') },
              { value: 'cancelled', label: t('status.cancelled') },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={paginatedItems} loading={loading} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />

      {/* Event Form Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('common.edit') : t('common.create')}
        size="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('admin.eventTitle')}
            required
            error={errors.title?.message}
            {...register('title', { required: t('validation.required') })}
          />
          <Input
            label={t('admin.eventTheme')}
            required
            error={errors.theme?.message}
            {...register('theme', { required: t('validation.required') })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t('admin.eventCategory')}
              required
              options={categories.map((c) => ({
                value: String(c.id),
                label: language === 'en' ? c.name_en : c.name_id,
              }))}
              {...register('category_id', { required: t('validation.required') })}
            />
            <Select
              label={t('admin.eventStatus')}
              options={[
                { value: 'published', label: t('status.published') },
                { value: 'draft', label: t('status.draft') },
                { value: 'completed', label: t('status.completed') },
                { value: 'cancelled', label: t('status.cancelled') },
              ]}
              {...register('status')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label={t('admin.eventDate')}
              type="date"
              required
              error={errors.event_date?.message}
              {...register('event_date', { required: t('validation.required') })}
            />
            <Input
              label={t('admin.startTime')}
              type="time"
              required
              {...register('start_time', { required: t('validation.required') })}
            />
            <Input
              label={t('admin.endTime')}
              type="time"
              required
              {...register('end_time', { required: t('validation.required') })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('admin.eventFee')}
              type="number"
              min="0"
              {...register('fee', { min: 0 })}
            />
            <Input
              label={t('admin.eventQuota')}
              type="number"
              min="1"
              required
              {...register('quota', { required: t('validation.required'), min: 1 })}
            />
          </div>

          <Input
            label={t('admin.eventLocation')}
            required
            error={errors.location?.message}
            {...register('location', { required: t('validation.required') })}
          />

          <div className="flex items-center gap-2">
            <input
              id="is_online_check"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-academic-700"
              {...register('is_online')}
            />
            <label htmlFor="is_online_check" className="text-sm font-semibold text-slate-700">
              {t('admin.isOnline')}
            </label>
          </div>

          {isOnlineWatch && (
            <Input
              label={t('admin.meetingUrl')}
              placeholder="https://zoom.fst.ac.id/j/..."
              {...register('meeting_url')}
            />
          )}

          <Textarea
            label={t('admin.eventDescription')}
            rows={4}
            required
            error={errors.description?.message}
            {...register('description', { required: t('validation.required') })}
          />

          <FileUpload
            label={t('admin.eventPoster')}
            accept="image/*"
            maxMb={2}
            valueName={posterData?.fileName || ''}
            onFileSelect={setPosterData}
            helperText="PNG/JPG/WEBP max 2 MB (optional)"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitting}>
              {t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={t('admin.confirmDeleteEvent')}
        loading={submitting}
      />
    </div>
  );
}
