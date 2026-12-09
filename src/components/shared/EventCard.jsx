import { Calendar, MapPin, Users, Wifi, Building2, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatShortDate, formatTimeRange } from '../../utils/formatDate';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function EventCard({ event }) {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const categoryName = event.category
    ? language === 'en'
      ? event.category.name_en
      : event.category.name_id
    : '-';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
      <Link to={`/events/${event.id}`} className="relative block aspect-[16/9] overflow-hidden bg-slate-100">
        <img
          src={event.poster}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="primary" className="bg-white/95 backdrop-blur-xs">
            {categoryName}
          </Badge>
          <Badge variant={event.is_online ? 'indigo' : 'neutral'} className="bg-white/95 backdrop-blur-xs">
            {event.is_online ? (
              <>
                <Wifi className="h-3 w-3" /> {t('common.online')}
              </>
            ) : (
              <>
                <Building2 className="h-3 w-3" /> {t('common.offline')}
              </>
            )}
          </Badge>
        </div>
        {event.status === 'completed' && (
          <div className="absolute right-3 top-3">
            <Badge variant="indigo" className="bg-slate-900/85 text-white border-transparent">
              {t('status.completed')}
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-academic-600" />
            {formatShortDate(event.event_date, language)} · {formatTimeRange(event.start_time, event.end_time)}
          </span>
          {event.average_rating > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {event.average_rating}
            </span>
          )}
        </div>

        <Link to={`/events/${event.id}`} className="group-hover:text-academic-700">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900">
            {event.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {event.theme}
        </p>

        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              {t('common.remainingQuota')}: <strong>{event.remaining_quota}</strong> / {event.quota}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {t('common.fee')}
            </span>
            <span
              className={`text-sm font-extrabold ${
                Number(event.fee) === 0 ? 'text-emerald-600' : 'text-academic-800'
              }`}
            >
              {formatCurrency(event.fee, language)}
            </span>
          </div>
          <Link to={`/events/${event.id}`}>
            <Button size="sm" variant="primary">
              {t('common.detail')}
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
