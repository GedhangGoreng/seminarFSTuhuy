import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import EventCard from '../../components/shared/EventCard';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { useLanguage } from '../../context/LanguageContext';
import { getCategories, getEvents } from '../../services/eventService';

export default function EventsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();

  const pageSize = 6;
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [type, setType] = useState('all');
  const [price, setPrice] = useState('all');
  const [timeframe, setTimeframe] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getEvents({
      search,
      category_id: categoryId,
      type,
      price,
      timeframe,
      date: dateFilter,
      page: currentPage,
      limit: pageSize,
      paginate: true,
    })
      .then((res) => {
        if (active) {
          setEvents(res.items);
          setMeta(res.meta);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, categoryId, type, price, timeframe, dateFilter, currentPage]);

  const totalPages = meta.totalPages || 1;
  const totalItems = meta.total || 0;
  const paginatedItems = events;

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: t('public.allCategories') },
      ...categories.map((c) => ({
        value: String(c.id),
        label: language === 'en' ? c.name_en : c.name_id,
      })),
    ],
    [categories, language, t]
  );

  const handleReset = () => {
    setSearch('');
    setCategoryId('all');
    setType('all');
    setPrice('all');
    setTimeframe('all');
    setDateFilter('');
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">{t('public.eventsPageTitle')}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{t('public.eventsPageDesc')}</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input
              leftIcon={Search}
              placeholder={t('public.searchEventPlaceholder')}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={t('common.search')}
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setCurrentPage(1);
              }}
              options={categoryOptions}
              aria-label={t('admin.eventCategory')}
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: t('public.allTypes') },
                { value: 'online', label: t('common.online') },
                { value: 'offline', label: t('common.offline') },
              ]}
              aria-label="Event format"
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={timeframe}
              onChange={(e) => {
                setTimeframe(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: t('public.allTimeframes') },
                { value: 'upcoming', label: t('public.upcomingOnly') },
                { value: 'past', label: t('public.pastOnly') },
              ]}
              aria-label="Timeframe"
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: t('public.allPrices') },
                { value: 'free', label: t('common.free') },
                { value: 'paid', label: t('public.paidOnly') },
              ]}
              aria-label={t('common.fee')}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <label htmlFor="event-date-filter" className="text-xs font-semibold text-slate-600">
              {t('common.date')}:
            </label>
            <input
              id="event-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700"
            />
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            {t('common.resetFilter')}
          </Button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title={t('common.noData')}
          description={t('public.eventsPageDesc')}
          action={
            <Button variant="secondary" size="sm" onClick={handleReset}>
              {t('common.resetFilter')}
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedItems.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
