import { useEffect, useState } from 'react';
import { CheckCircle2, FileCheck2, Search, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Input, { Textarea } from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getEvents } from '../../services/eventService';
import {
  getRegistrations,
  markAttendance,
  verifyRegistration,
} from '../../services/registrationService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatShortDate } from '../../utils/formatDate';

export default function AdminRegistrationsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const pageSize = 8;
  const [registrations, setRegistrations] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [verifyTarget, setVerifyTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getEvents({ includeAllStatuses: true }).then(setEvents);
  }, []);

  const loadData = () => {
    setLoading(true);
    getRegistrations({
      search,
      event_id: eventFilter,
      status: statusFilter,
      page: currentPage,
      limit: pageSize,
      paginate: true,
    })
      .then((res) => {
        setRegistrations(res.items);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, eventFilter, statusFilter, currentPage]);

  const totalPages = meta.totalPages || 1;
  const totalItems = meta.total || 0;
  const paginatedItems = registrations;

  const openVerifyModal = (reg) => {
    setVerifyTarget(reg);
    setRejectReason(reg.reject_reason || '');
    setReasonError('');
  };

  const handleDecision = async (nextStatus) => {
    if (nextStatus === 'rejected' && !rejectReason.trim()) {
      setReasonError(t('validation.required'));
      return;
    }
    setSubmitting(true);
    try {
      await verifyRegistration(verifyTarget.id, {
        status: nextStatus,
        reject_reason: rejectReason,
      });
      toast.success(t('common.save'));
      setVerifyTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttendanceChange = async (regId, attendance) => {
    await markAttendance(regId, attendance);
    toast.success(t('common.save'));
    loadData();
  };

  const columns = [
    {
      key: 'user',
      label: t('roles.peserta'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.user?.name}</p>
          <p className="text-xs text-slate-500">{r.user?.nim_nip} · {r.user?.institution}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: t('nav.events'),
      render: (r) => (
        <div className="max-w-xs">
          <p className="truncate font-semibold text-slate-900">{r.event?.title}</p>
          <p className="text-xs text-slate-500">
            {formatShortDate(r.event?.event_date, language)} · {formatCurrency(r.event?.fee, language)}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      label: t('common.status'),
      render: (r) => (
        <div className="flex flex-col gap-1">
          <StatusBadge status={r.status} />
          <StatusBadge status={r.payment_status} />
        </div>
      ),
    },
    {
      key: 'attendance',
      label: t('admin.markAttendance'),
      render: (r) => (
        <select
          value={r.attendance}
          disabled={r.status !== 'approved'}
          onChange={(e) => handleAttendanceChange(r.id, e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50"
          aria-label={t('admin.markAttendance')}
        >
          <option value="pending">{t('status.pendingAttendance')}</option>
          <option value="present">{t('status.present')}</option>
          <option value="absent">{t('status.absent')}</option>
        </select>
      ),
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <Button size="sm" variant="outlinePrimary" onClick={() => openVerifyModal(r)}>
          <FileCheck2 className="h-3.5 w-3.5" />
          {t('common.verify')}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageRegistrations')}</h1>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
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
        <div className="sm:col-span-5">
          <Select
            value={eventFilter}
            onChange={(e) => {
              setEventFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: `${t('common.all')} ${t('nav.events')}` },
              ...events.map((ev) => ({ value: String(ev.id), label: ev.title })),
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
              { value: 'pending', label: t('status.pending') },
              { value: 'approved', label: t('status.approved') },
              { value: 'rejected', label: t('status.rejected') },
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

      {/* Payment & Registration Verification Modal */}
      <Modal
        isOpen={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title={t('admin.verifyPaymentTitle')}
        subtitle={`${verifyTarget?.user?.name || ''} — ${verifyTarget?.event?.title || ''}`}
        size="lg"
      >
        {verifyTarget && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <p><strong>{t('roles.peserta')}:</strong> {verifyTarget.user?.name}</p>
              <p><strong>{t('auth.nimNip')}:</strong> {verifyTarget.user?.nim_nip}</p>
              <p><strong>{t('common.fee')}:</strong> {formatCurrency(verifyTarget.event?.fee, language)}</p>
              <p>
                <strong>{t('common.status')}:</strong>{' '}
                <StatusBadge status={verifyTarget.status} />
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('admin.paymentProof')}
              </h3>
              {Number(verifyTarget.event?.fee) === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  {t('participant.freeEventNote')}
                </div>
              ) : verifyTarget.payment_proof ? (
                verifyTarget.payment_proof.startsWith('data:application/pdf') ||
                /\.pdf($|\?)/i.test(verifyTarget.payment_proof) ? (
                  <a
                    href={verifyTarget.payment_proof}
                    target="_blank"
                    rel="noreferrer"
                    download={`bukti-bayar-${verifyTarget.id}.pdf`}
                    className="inline-flex items-center gap-2 rounded-xl border border-academic-200 bg-academic-50 px-4 py-3 text-sm font-bold text-academic-800"
                  >
                    {t('common.download')} PDF
                  </a>
                ) : (
                  <img
                    src={verifyTarget.payment_proof}
                    alt={t('admin.paymentProof')}
                    className="max-h-72 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                  />
                )
              ) : (
                <p className="text-sm text-slate-500">{t('common.noData')}</p>
              )}
            </div>

            <Textarea
              label={t('admin.rejectReasonLabel')}
              rows={2}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                setReasonError('');
              }}
              error={reasonError}
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setVerifyTarget(null)}>
                {t('common.cancel')}
              </Button>
              <Button
                variant="danger"
                loading={submitting}
                onClick={() => handleDecision('rejected')}
              >
                <XCircle className="h-4 w-4" />
                {t('admin.rejectBtn')}
              </Button>
              <Button
                variant="success"
                loading={submitting}
                onClick={() => handleDecision('approved')}
              >
                <CheckCircle2 className="h-4 w-4" />
                {t('admin.approveBtn')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
