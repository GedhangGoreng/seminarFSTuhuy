import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Mic2,
  Users,
  Wallet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StarRating from '../../components/shared/StarRating';
import StatusBadge from '../../components/shared/StatusBadge';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getEventById } from '../../services/eventService';
import { getRegistrationsByUser } from '../../services/registrationService';
import { getReviewsByEvent } from '../../services/reviewService';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatShortDate, formatTimeRange } from '../../utils/formatDate';

export default function EventDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user, isParticipant, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [myRegistration, setMyRegistration] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getEventById(id), getReviewsByEvent(id)])
      .then(async ([ev, revs]) => {
        if (!active) return;
        setEvent(ev);
        setReviews(revs);
        if (user?.id && ev) {
          const regs = await getRegistrationsByUser(user.id);
          if (active) {
            setMyRegistration(regs.find((r) => r.event_id === ev.id) || null);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user?.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-72 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t('errors.notFoundTitle')}</h1>
        <Link to="/events" className="mt-4 inline-block">
          <Button variant="secondary">{t('common.back')}</Button>
        </Link>
      </div>
    );
  }

  const categoryName = event.category
    ? language === 'en'
      ? event.category.name_en
      : event.category.name_id
    : '-';

  const isCompleted = event.status === 'completed';
  const isFull = event.remaining_quota <= 0;

  const handleRegisterClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/participant/register/${event.id}` } });
      return;
    }
    if (isParticipant) {
      navigate(`/participant/register/${event.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/events"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-academic-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('common.back')}
      </Link>

      {/* Hero Header Card */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <img
              src={event.poster}
              alt={event.title}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-6 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="primary">{categoryName}</Badge>
                <Badge variant={event.is_online ? 'indigo' : 'neutral'}>
                  {event.is_online ? t('common.online') : t('common.offline')}
                </Badge>
                <StatusBadge status={event.status} />
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {event.title}
              </h1>
              <p className="mt-2 text-base font-medium text-academic-700">{event.theme}</p>

              <div className="mt-6 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-bold text-slate-900">{t('public.aboutEvent')}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {event.description}
                </p>
              </div>
            </div>
          </div>

          {/* Speakers, Moderators, Committee */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
              <Mic2 className="h-5 w-5 text-academic-700" />
              {t('public.speakersAndCommittee')}
            </h2>
            {event.speakers?.length === 0 ? (
              <p className="text-sm text-slate-500">{t('public.noSpeakersYet')}</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {event.speakers.map((es) => (
                  <div
                    key={es.id}
                    className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                  >
                    <img
                      src={es.speaker.photo}
                      alt={es.speaker.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <Badge variant="primary" className="mb-1">
                        {t(`roles.${es.role}`)}
                      </Badge>
                      <p className="text-sm font-bold text-slate-900">{es.speaker.name}</p>
                      <p className="text-xs font-medium text-academic-700">{es.speaker.position}</p>
                      <p className="text-xs text-slate-500">{es.speaker.institution}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Rundown / Schedule */}
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
              <Clock className="h-5 w-5 text-academic-700" />
              {t('public.rundownTitle')}
            </h2>
            {!event.schedules || event.schedules.length === 0 ? (
              <p className="text-sm text-slate-500">{t('public.noSchedulesYet')}</p>
            ) : (
              <div className="space-y-3">
                {event.schedules.map((sch, idx) => (
                  <div
                    key={sch.id}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-academic-700 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{sch.session_title}</p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          {sch.speaker && (
                            <span>
                              {t('roles.narasumber')}: <strong>{sch.speaker.name}</strong>
                            </span>
                          )}
                          {sch.moderator && (
                            <span>
                              {t('roles.moderator')}: <strong>{sch.moderator.name}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Badge variant="neutral" className="self-start sm:self-center">
                      {formatTimeRange(sch.start_time, sch.end_time)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Participant Ratings & Comments */}
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">{t('public.reviewsTitle')}</h2>
              {event.average_rating > 0 && (
                <div className="flex items-center gap-2">
                  <StarRating value={event.average_rating} readOnly size="sm" />
                  <span className="text-sm font-bold text-slate-800">
                    {event.average_rating} / 5 ({reviews.length})
                  </span>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">{t('public.noReviewsYet')}</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rv) => (
                  <div key={rv.id} className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rv.user?.name || 'Peserta'}</p>
                        <p className="text-xs text-slate-500">{rv.user?.institution}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating value={rv.rating} readOnly size="sm" />
                        <span className="text-xs text-slate-400">
                          {formatShortDate(rv.created_at, language)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{rv.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sticky Sidebar Info & Registration CTA */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <Card>
              <div className="mb-4 border-b border-slate-100 pb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t('common.fee')}
                </span>
                <p
                  className={`mt-1 text-2xl font-extrabold ${
                    Number(event.fee) === 0 ? 'text-emerald-600' : 'text-academic-900'
                  }`}
                >
                  {formatCurrency(event.fee, language)}
                </p>
              </div>

              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                  <div>
                    <span className="block text-xs text-slate-400">{t('common.date')}</span>
                    <span className="font-semibold">{formatDate(event.event_date, language)}</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                  <div>
                    <span className="block text-xs text-slate-400">{t('common.time')}</span>
                    <span className="font-semibold">
                      {formatTimeRange(event.start_time, event.end_time)}
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                  <div>
                    <span className="block text-xs text-slate-400">{t('common.location')}</span>
                    <span className="font-semibold">{event.location}</span>
                  </div>
                </li>
                {event.is_online && event.meeting_url && (
                  <li className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                    <div className="min-w-0">
                      <span className="block text-xs text-slate-400">Meeting Link</span>
                      <span className="block truncate text-xs font-semibold text-academic-700">
                        {myRegistration?.status === 'approved'
                          ? event.meeting_url
                          : language === 'en'
                          ? 'Visible after approval'
                          : 'Tersedia setelah diterima'}
                      </span>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                  <div>
                    <span className="block text-xs text-slate-400">{t('common.quota')}</span>
                    <span className="font-semibold">
                      {event.remaining_quota} / {event.quota} ({t('common.remainingQuota')})
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-academic-700" />
                  <div>
                    <span className="block text-xs text-slate-400">{t('admin.eventCategory')}</span>
                    <span className="font-semibold">{categoryName}</span>
                  </div>
                </li>
              </ul>

              <div className="mt-6">
                {myRegistration ? (
                  <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t('public.alreadyRegistered')}</span>
                    </div>
                    <div className="flex justify-center">
                      <StatusBadge status={myRegistration.status} />
                    </div>
                    <Link to="/participant/registrations" className="block">
                      <Button size="sm" variant="secondary" className="w-full">
                        {t('nav.myRegistrations')}
                      </Button>
                    </Link>
                  </div>
                ) : isCompleted ? (
                  <Button disabled className="w-full">
                    {t('public.eventEnded')}
                  </Button>
                ) : isFull ? (
                  <Button disabled className="w-full">
                    {t('public.quotaFull')}
                  </Button>
                ) : user?.role === 'admin' ? (
                  <Link to="/admin/events" className="block">
                    <Button variant="secondary" className="w-full">
                      {t('nav.manageEvents')}
                    </Button>
                  </Link>
                ) : (
                  <Button size="lg" className="w-full" onClick={handleRegisterClick}>
                    {t('public.registerNow')}
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
