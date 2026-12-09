import { useEffect, useState } from 'react';
import { Building2, Calendar, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { useLanguage } from '../../context/LanguageContext';
import { getSpeakers } from '../../services/speakerService';
import { formatShortDate } from '../../utils/formatDate';

export default function SpeakersPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [speakers, setSpeakers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSpeaker, setSelectedSpeaker] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getSpeakers(search)
      .then((list) => {
        if (active) setSpeakers(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">{t('public.speakersPageTitle')}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{t('public.speakersPageDesc')}</p>
        </div>
        <div className="w-full sm:w-80">
          <Input
            leftIcon={Search}
            placeholder={t('public.searchSpeakerPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t('common.search')}
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : speakers.length === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {speakers.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => setSelectedSpeaker(sp)}
              className="text-left focus-visible:outline-none"
            >
              <Card hover className="flex h-full flex-col">
                <div className="flex items-center gap-3.5">
                  <img
                    src={sp.photo}
                    alt={sp.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 text-sm font-bold text-slate-900">{sp.name}</h2>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-academic-700">
                      {sp.position}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sp.institution}</span>
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                  {sp.bio}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-academic-700">
                  <span>
                    {sp.events?.length || 0} {t('nav.events')}
                  </span>
                  <span>{t('common.detail')} →</span>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* Speaker Profile Modal */}
      <Modal
        isOpen={Boolean(selectedSpeaker)}
        onClose={() => setSelectedSpeaker(null)}
        title={selectedSpeaker?.name}
        subtitle={selectedSpeaker?.position}
        size="md"
      >
        {selectedSpeaker && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-4 rounded-2xl bg-slate-50 p-5 sm:flex-row">
              <img
                src={selectedSpeaker.photo}
                alt={selectedSpeaker.name}
                className="h-24 w-24 shrink-0 rounded-2xl object-cover shadow-sm"
              />
              <div>
                <p className="text-base font-bold text-slate-900">{selectedSpeaker.name}</p>
                <p className="text-sm font-semibold text-academic-700">{selectedSpeaker.position}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5" />
                  {selectedSpeaker.institution}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('admin.speakerBio')}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{selectedSpeaker.bio}</p>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('public.speakerEvents')}
              </h3>
              {selectedSpeaker.events?.length === 0 ? (
                <p className="text-xs text-slate-500">{t('common.noData')}</p>
              ) : (
                <div className="space-y-2">
                  {selectedSpeaker.events.map((es) => (
                    <Link
                      key={es.id}
                      to={`/events/${es.event.id}`}
                      onClick={() => setSelectedSpeaker(null)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-academic-300 hover:bg-academic-50/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{es.event.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3 w-3" />
                          {formatShortDate(es.event.event_date, language)}
                        </p>
                      </div>
                      <Badge variant="primary">{t(`roles.${es.role}`)}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
