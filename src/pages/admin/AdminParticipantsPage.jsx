import { useEffect, useState } from 'react';
import { Edit3, Eye, Search, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import Table from '../../components/ui/Table';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getRegistrationsByUser } from '../../services/registrationService';
import { deleteUser, getParticipants, updateUser } from '../../services/userService';
import { formatShortDate } from '../../utils/formatDate';
import { EMAIL_REGEX, PHONE_REGEX } from '../../utils/validators';

export default function AdminParticipantsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const pageSize = 8;
  const [participants, setParticipants] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailUser, setDetailUser] = useState(null);
  const [detailRegs, setDetailRegs] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const loadData = () => {
    setLoading(true);
    getParticipants({ search, page: currentPage, limit: pageSize, paginate: true })
      .then((res) => {
        setParticipants(res.items);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, currentPage]);

  const totalPages = meta.totalPages || 1;
  const totalItems = meta.total || 0;
  const paginatedItems = participants;

  const openDetail = async (user) => {
    setDetailUser(user);
    const regs = await getRegistrationsByUser(user.id);
    setDetailRegs(regs);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    reset({
      name: user.name,
      nim_nip: user.nim_nip,
      email: user.email,
      phone: user.phone,
      institution: user.institution,
    });
  };

  const onSaveEdit = async (values) => {
    setSubmitting(true);
    try {
      await updateUser(editingUser.id, values);
      toast.success(t('common.save'));
      setEditingUser(null);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteUser(deleteTarget.id);
      toast.success(t('common.delete'));
      setDeleteTarget(null);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: t('auth.name'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-500">{r.nim_nip}</p>
        </div>
      ),
    },
    { key: 'email', label: t('auth.email') },
    { key: 'phone', label: t('auth.phone') },
    { key: 'institution', label: t('auth.institution') },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => openDetail(r)} title={t('common.detail')}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(r)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageParticipants')}</h1>
        <div className="w-full sm:w-80">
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
      </div>

      <Table columns={columns} data={paginatedItems} loading={loading} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser?.name}
        subtitle={detailUser?.nim_nip}
        size="lg"
      >
        {detailUser && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <p><strong>{t('auth.email')}:</strong> {detailUser.email}</p>
              <p><strong>{t('auth.phone')}:</strong> {detailUser.phone}</p>
              <p className="sm:col-span-2"><strong>{t('auth.institution')}:</strong> {detailUser.institution}</p>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('nav.myRegistrations')} ({detailRegs.length})
              </h3>
              {detailRegs.length === 0 ? (
                <p className="text-xs text-slate-500">{t('common.noData')}</p>
              ) : (
                <div className="space-y-2">
                  {detailRegs.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{reg.event?.title}</p>
                        <p className="text-slate-500">{formatShortDate(reg.event?.event_date, language)}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <StatusBadge status={reg.status} />
                        <StatusBadge status={reg.attendance} type="attendance" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={t('common.edit')}
        size="md"
      >
        <form onSubmit={handleSubmit(onSaveEdit)} className="space-y-4">
          <Input
            label={t('auth.name')}
            required
            error={errors.name?.message}
            {...register('name', { required: t('validation.required') })}
          />
          <Input
            label={t('auth.nimNip')}
            required
            error={errors.nim_nip?.message}
            {...register('nim_nip', { required: t('validation.required') })}
          />
          <Input
            label={t('auth.email')}
            type="email"
            required
            error={errors.email?.message}
            {...register('email', {
              required: t('validation.required'),
              pattern: { value: EMAIL_REGEX, message: t('validation.email') },
            })}
          />
          <Input
            label={t('auth.phone')}
            required
            error={errors.phone?.message}
            {...register('phone', {
              required: t('validation.required'),
              pattern: { value: PHONE_REGEX, message: t('validation.phone') },
            })}
          />
          <Input
            label={t('auth.institution')}
            required
            error={errors.institution?.message}
            {...register('institution', { required: t('validation.required') })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditingUser(null)}>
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
        message={t('admin.confirmDeleteUser')}
        loading={submitting}
      />
    </div>
  );
}
