import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  Layers,
  Mic2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import EventCard from '../../components/shared/EventCard';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { useLanguage } from '../../context/LanguageContext';
import { getCategories, getEvents } from '../../services/eventService';
import { getPublicStats } from '../../services/reportService';
import { getSpeakers } from '../../services/speakerService';

export default function LandingPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getEvents({ timeframe: 'upcoming' }),
      getCategories(),
      getSpeakers(),
      getPublicStats(),
    ])
      .then(([evList, catList, spList, st]) => {
        if (!active) return;
        setEvents(evList.slice(0, 6));
        setCategories(catList);
        setSpeakers(spList.slice(0, 4));
        setStats(st);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statItems = [
    {
      label: t('public.statsEvents'),
      value: stats?.totalEvents ?? 12,
      icon: Calendar,
      color: 'bg-academic-50 text-academic-700',
    },
    {
      label: t('public.statsParticipants'),
      value: stats?.totalParticipants ?? 20,
      icon: Users,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: t('public.statsSpeakers'),
      value: stats?.totalSpeakers ?? 8,
      icon: Mic2,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: t('public.statsCertificates'),
      value: stats?.totalCertificates ?? 5,
      icon: Award,
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-academic-950 via-academic-900 to-academic-800 py-16 text-white sm:py-24">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-academic-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-academic-400/30 bg-academic-800/70 px-3.5 py-1.5 text-xs font-semibold text-academic-100">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>{t('public.heroBadge')}</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                {t('public.heroTitle')}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-academic-100/90 sm:text-lg">
                {t('public.heroDesc')}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/events">
                  <Button size="lg" className="bg-amber-500 text-slate-950 hover:bg-amber-400">
                    <Compass className="h-5 w-5" />
                    {t('public.exploreEvents')}
                  </Button>
                </Link>
                <Link to="/speakers">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    <Mic2 className="h-5 w-5" />
                    {t('public.viewSpeakers')}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-4">
                {statItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md"
                    >
                      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-amber-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="text-3xl font-extrabold text-white">{item.value}+</p>
                      <p className="mt-1 text-xs font-medium text-academic-100">{item.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">{t('public.categoriesTitle')}</h2>
            <p className="mt-1 text-sm text-slate-600">{t('public.categoriesDesc')}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/events?category=${cat.id}`}
              className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-all hover:border-academic-300 hover:bg-academic-50/40 hover:shadow-elevated"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-academic-50 text-academic-700 group-hover:bg-academic-700 group-hover:text-white transition-colors">
                <Layers className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {language === 'en' ? cat.name_en : cat.name_id}
                </p>
                <p className="text-xs text-slate-500">
                  {language === 'en' ? cat.name_id : cat.name_en}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured & Upcoming Events */}
      <section className="border-y border-slate-200/80 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{t('public.featuredEvents')}</h2>
              <p className="mt-1 text-sm text-slate-600">{t('public.featuredEventsDesc')}</p>
            </div>
            <Link to="/events">
              <Button variant="outlinePrimary" size="sm">
                {t('public.viewAllEvents')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <CardGridSkeleton count={6} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Speakers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">{t('public.featuredSpeakers')}</h2>
            <p className="mt-1 text-sm text-slate-600">{t('public.featuredSpeakersDesc')}</p>
          </div>
          <Link to="/speakers">
            <Button variant="secondary" size="sm">
              {t('public.viewSpeakers')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {speakers.map((sp) => (
            <Card key={sp.id} hover className="flex flex-col items-center text-center">
              <img
                src={sp.photo}
                alt={sp.name}
                className="mb-4 h-24 w-24 rounded-2xl object-cover shadow-sm"
              />
              <h3 className="text-sm font-bold text-slate-900">{sp.name}</h3>
              <p className="mt-1 text-xs font-semibold text-academic-700">{sp.position}</p>
              <p className="mt-0.5 text-xs text-slate-500">{sp.institution}</p>
              <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600">{sp.bio}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-academic-800 to-academic-700 p-8 text-white shadow-elevated sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-academic-200">
              <GraduationCap className="h-4 w-4" />
              <span>{t('brand.faculty')}</span>
            </div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              {language === 'en'
                ? 'Ready to join FST scientific forums & conferences?'
                : 'Siap berpartisipasi dalam forum ilmiah & konferensi FST?'}
            </h2>
            <p className="mt-2 text-sm text-academic-100">
              {language === 'en'
                ? 'Create a participant account to register for events, submit papers, print E-Tickets, and download certificates.'
                : 'Buat akun peserta untuk mendaftar kegiatan, mengunggah makalah, mencetak E-Ticket, dan mengunduh sertifikat resmi.'}
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link to="/register">
              <Button size="lg" className="bg-white text-academic-900 hover:bg-academic-50">
                <BookOpen className="h-4 w-4" />
                {t('nav.register')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
