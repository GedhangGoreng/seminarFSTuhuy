import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, CreditCard, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FileUpload from '../../components/ui/FileUpload';
import Select from '../../components/ui/Select';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getEvents } from '../../services/eventService';
import { registerToEvent } from '../../services/registrationService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatTimeRange } from '../../utils/formatDate';
import { validateImageOrPdfFile } from '../../utils/validators';

export default function RegisterEventPage() {
  const { eventId } = useParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(eventId ? String(eventId) : '');
  const [paymentFile, setPaymentFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getEvents({ timeframe: 'upcoming' }).then((list) => {
      const openEvents = list.filter((e) => e.status === 'published');
      setEvents(openEvents);
      if (!selectedEventId && openEvents.length > 0) {
        setSelectedEventId(String(openEvents[0].id));
      }
    });
  }, [selectedEventId]);

  const selectedEvent = events.find((e) => String(e.id) === String(selectedEventId)) || null;
  const isPaid = selectedEvent && Number(selectedEvent.fee) > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFileError('');

    if (!selectedEvent) return;
    if (isPaid && !paymentFile?.file) {
      setFileError(t('validation.fileRequired'));
      return;
    }

    setSubmitting(true);
    try {
      await registerToEvent({
        user_id: user.id,
        event_id: selectedEvent.id,
        payment_proof: isPaid ? paymentFile.file : null,
      });
      toast.success(t('participant.registrationCreated'));
      navigate('/participant/registrations');
    } catch (err) {
      if (err.message === 'ALREADY_REGISTERED') {
        toast.warning(t('public.alreadyRegistered'));
        navigate('/participant/registrations');
      } else if (err.message === 'QUOTA_FULL') {
        toast.error(t('public.quotaFull'));
      } else {
        toast.error(getErrorMessage(err, t('errors.generic')));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/events"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-academic-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {t('participant.registerStepTitle')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Select Event */}
        <Card>
          <h2 className="mb-4 text-base font-bold text-slate-900">
            1. {t('participant.selectEvent')}
          </h2>
          <Select
            label={t('participant.selectEvent')}
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              setPaymentFile(null);
              setFileError('');
            }}
            options={events.map((ev) => ({
              value: String(ev.id),
              label: `${ev.title} (${formatCurrency(ev.fee, language)})`,
            }))}
            required
          />

          {selectedEvent && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-bold text-slate-900">{selectedEvent.title}</p>
              <div className="mt-2 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-academic-700" />
                  {formatDate(selectedEvent.event_date, language)} ·{' '}
                  {formatTimeRange(selectedEvent.start_time, selectedEvent.end_time)}
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-academic-700" />
                  {selectedEvent.location}
                </p>
              </div>
              <p className="mt-2 text-xs font-bold text-academic-800">
                {t('common.fee')}: {formatCurrency(selectedEvent.fee, language)} ·{' '}
                {t('common.remainingQuota')}: {selectedEvent.remaining_quota}/{selectedEvent.quota}
              </p>
            </div>
          )}
        </Card>

        {/* Step 2: Confirm Profile */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              2. {t('participant.confirmProfile')}
            </h2>
            <Link to="/participant/profile" className="text-xs font-semibold text-academic-700 hover:underline">
              {t('common.edit')}
            </Link>
          </div>
          <div className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-400">{t('auth.name')}</span>
              <p className="font-semibold text-slate-900">{user?.name}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">{t('auth.nimNip')}</span>
              <p className="font-semibold text-slate-900">{user?.nim_nip}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">{t('auth.email')}</span>
              <p className="font-semibold text-slate-900">{user?.email}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">{t('auth.institution')}</span>
              <p className="font-semibold text-slate-900">{user?.institution}</p>
            </div>
          </div>
        </Card>

        {/* Step 3: Payment Proof */}
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <CreditCard className="h-5 w-5 text-academic-700" />
            3. {t('participant.paymentSection')}
          </h2>

          {isPaid ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                {t('participant.paymentInstruction', {
                  amount: formatCurrency(selectedEvent.fee, language),
                })}
              </div>
              <FileUpload
                label={t('admin.paymentProof')}
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                maxMb={5}
                validator={validateImageOrPdfFile}
                valueName={paymentFile?.fileName || ''}
                onFileSelect={(res) => {
                  setPaymentFile(res);
                  setFileError('');
                }}
                error={fileError}
                required
                helperText="JPG, PNG, WEBP, atau PDF (Maks. 5 MB)"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <span>{t('participant.freeEventNote')}</span>
            </div>
          )}
        </Card>

        <div className="flex justify-end gap-3">
          <Link to="/events">
            <Button variant="secondary">{t('common.cancel')}</Button>
          </Link>
          <Button type="submit" size="lg" loading={submitting} disabled={!selectedEvent}>
            {t('participant.submitRegistration')}
          </Button>
        </div>
      </form>
    </div>
  );
}
