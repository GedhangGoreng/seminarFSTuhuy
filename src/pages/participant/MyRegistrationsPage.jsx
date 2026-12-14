import { useEffect, useState } from 'react';
import { Award, FileUp, Ticket, UploadCloud } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import FileUpload from '../../components/ui/FileUpload';
import Modal from '../../components/ui/Modal';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import {
  getRegistrationsByUser,
  reuploadPaymentProof,
} from '../../services/registrationService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatShortDate } from '../../utils/formatDate';
import { validateImageOrPdfFile } from '../../utils/validators';

export default function MyRegistrationsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reuploadTarget, setReuploadTarget] = useState(null);
  const [newProof, setNewProof] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    if (!user?.id) return;
    setLoading(true);
    getRegistrationsByUser(user.id)
      .then(setRegistrations)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleReuploadSubmit = async () => {
    if (!newProof?.file || !reuploadTarget) return;
    setSubmitting(true);
    try {
      await reuploadPaymentProof(reuploadTarget.id, newProof.file);
      toast.success(t('participant.reuploadSuccess'));
      setReuploadTarget(null);
      setNewProof(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.myRegistrations')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('participant.myRegistrationsDesc')}</p>
        </div>
        <Link to="/participant/register">
          <Button>{t('public.registerNow')}</Button>
        </Link>
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : registrations.length === 0 ? (
        <EmptyState
          title={t('common.noData')}
          action={
            <Link to="/events">
              <Button>{t('public.exploreEvents')}</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {registrations.map((reg) => {
            const isConference = reg.event?.category_id === 5;
            const canReupload =
              (reg.status === 'rejected' || reg.payment_status === 'rejected') &&
              Number(reg.event?.fee) > 0;

            return (
              <Card key={reg.id} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={reg.status} />
                    <StatusBadge status={reg.payment_status} />
                    {reg.status === 'approved' && (
                      <StatusBadge status={reg.attendance} type="attendance" />
                    )}
                  </div>

                  <Link
                    to={`/events/${reg.event?.id}`}
                    className="block text-base font-bold text-slate-900 hover:text-academic-700"
                  >
                    {reg.event?.title}
                  </Link>

                  <p className="text-xs text-slate-500">
                    {formatShortDate(reg.event?.event_date, language)} ·{' '}
                    {formatCurrency(reg.event?.fee, language)} ·{' '}
                    {reg.event?.location}
                  </p>

                  {reg.status === 'rejected' && reg.reject_reason && (
                    <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                      <strong>{t('participant.rejectionReason')}:</strong> {reg.reject_reason}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canReupload && (
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() => {
                        setReuploadTarget(reg);
                        setNewProof(null);
                      }}
                    >
                      <UploadCloud className="h-4 w-4" />
                      {t('participant.reuploadProof')}
                    </Button>
                  )}

                  {reg.status === 'approved' && (
                    <Link to={`/participant/tickets/${reg.id}`}>
                      <Button size="sm" variant="outlinePrimary">
                        <Ticket className="h-4 w-4" />
                        {t('nav.eTicket')}
                      </Button>
                    </Link>
                  )}

                  {reg.status === 'approved' && isConference && (
                    <Link to="/participant/papers">
                      <Button size="sm" variant="secondary">
                        <FileUp className="h-4 w-4" />
                        {t('nav.uploadPaper')}
                      </Button>
                    </Link>
                  )}

                  {reg.certificate && (
                    <Link to="/participant/certificates">
                      <Button size="sm" variant="success">
                        <Award className="h-4 w-4" />
                        {t('nav.certificates')}
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Re-upload Payment Proof Modal */}
      <Modal
        isOpen={Boolean(reuploadTarget)}
        onClose={() => setReuploadTarget(null)}
        title={t('participant.reuploadProof')}
        subtitle={reuploadTarget?.event?.title}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReuploadTarget(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={submitting}
              disabled={!newProof?.file}
              onClick={handleReuploadSubmit}
            >
              {t('common.submit')}
            </Button>
          </>
        }
      >
        {reuploadTarget && (
          <div className="space-y-4">
            {reuploadTarget.reject_reason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <strong>{t('participant.rejectionReason')}:</strong>{' '}
                {reuploadTarget.reject_reason}
              </div>
            )}
            <FileUpload
              label={t('admin.paymentProof')}
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              maxMb={5}
              validator={validateImageOrPdfFile}
              valueName={newProof?.fileName || ''}
              onFileSelect={setNewProof}
              required
              helperText="JPG, PNG, WEBP, atau PDF (Maks. 5 MB)"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
