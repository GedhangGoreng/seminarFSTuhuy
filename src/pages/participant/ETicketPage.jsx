import { useEffect, useState } from 'react';
import { Calendar, Clock, GraduationCap, MapPin, Printer, Ticket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import Select from '../../components/ui/Select';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRegistrationsByUser } from '../../services/registrationService';
import { formatDate, formatTimeRange } from '../../utils/formatDate';

export default function ETicketPage() {
  const { registrationId } = useParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(registrationId || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    getRegistrationsByUser(user.id)
      .then((regs) => {
        const approved = regs.filter((r) => r.status === 'approved');
        setTickets(approved);
        if (registrationId && approved.some((r) => String(r.id) === String(registrationId))) {
          setSelectedId(String(registrationId));
        } else if (approved.length > 0) {
          setSelectedId(String(approved[0].id));
        }
      })
      .finally(() => setLoading(false));
  }, [user?.id, registrationId]);

  const currentTicket = tickets.find((tItem) => String(tItem.id) === String(selectedId)) || null;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('participant.ticketPageTitle')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('participant.ticketPageDesc')}</p>
        </div>
        {currentTicket && (
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {t('participant.printTicket')}
          </Button>
        )}
      </div>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : tickets.length === 0 ? (
        <EmptyState icon={Ticket} title={t('participant.noTickets')} />
      ) : (
        <>
          {tickets.length > 1 && (
            <div className="no-print max-w-md">
              <Select
                label={t('participant.selectEvent')}
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                options={tickets.map((tk) => ({
                  value: String(tk.id),
                  label: tk.event?.title,
                }))}
              />
            </div>
          )}

          {currentTicket && (
            <div className="print-ticket mx-auto max-w-2xl overflow-hidden rounded-3xl border-2 border-academic-800 bg-white shadow-elevated">
              {/* Ticket Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-academic-900 to-academic-700 px-6 py-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-academic-200">
                      {t('brand.faculty')}
                    </p>
                    <p className="text-lg font-extrabold tracking-tight">E-TICKET PESERTA</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] uppercase tracking-wider text-academic-200">
                    Ticket Code
                  </span>
                  <span className="font-mono text-base font-extrabold text-amber-300">
                    FST-{new Date().getFullYear()}-{String(currentTicket.id).padStart(4, '0')}
                  </span>
                </div>
              </div>

              {/* Ticket Body */}
              <div className="p-6 sm:p-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-300 pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t('admin.eventTitle')}
                    </span>
                    <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                      {currentTicket.event?.title}
                    </h2>
                  </div>
                  <StatusBadge status={currentTicket.status} />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-xs text-slate-400">{t('auth.name')}</span>
                      <p className="font-bold text-slate-900">{currentTicket.user?.name}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400">{t('auth.nimNip')}</span>
                      <p className="font-semibold text-slate-800">{currentTicket.user?.nim_nip}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400">{t('auth.institution')}</span>
                      <p className="font-semibold text-slate-800">{currentTicket.user?.institution}</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <Calendar className="mt-0.5 h-4 w-4 text-academic-700" />
                      <div>
                        <span className="block text-xs text-slate-400">{t('common.date')}</span>
                        <span className="font-semibold text-slate-800">
                          {formatDate(currentTicket.event?.event_date, language)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-4 w-4 text-academic-700" />
                      <div>
                        <span className="block text-xs text-slate-400">{t('common.time')}</span>
                        <span className="font-semibold text-slate-800">
                          {formatTimeRange(currentTicket.event?.start_time, currentTicket.event?.end_time)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 text-academic-700" />
                      <div>
                        <span className="block text-xs text-slate-400">{t('common.location')}</span>
                        <span className="font-semibold text-slate-800">
                          {currentTicket.event?.location}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {currentTicket.event?.is_online && currentTicket.event?.meeting_url && (
                  <div className="mt-5 rounded-xl border border-academic-200 bg-academic-50 px-4 py-3 text-xs text-academic-900">
                    <strong>Meeting URL:</strong> {currentTicket.event.meeting_url}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-center text-[11px] font-medium text-slate-500">
                SIMPOSIUM FST · {t('brand.faculty')} · Valid Participant Admission Card
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
