import { useEffect, useState } from 'react';
import { Calendar, Clock, Mic2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Card from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { useLanguage } from '../../context/LanguageContext';
import { getDashboardStats } from '../../services/reportService';

const PIE_COLORS = ['#1d4ed8', '#059669', '#d97706', '#4f46e5', '#0284c7'];

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDashboardStats(language)
      .then(setStats)
      .finally(() => setLoading(false));
  }, [language]);

  const kpis = [
    {
      label: t('admin.kpiEvents'),
      value: stats?.kpi?.totalEvents ?? 0,
      icon: Calendar,
      color: 'bg-academic-50 text-academic-700',
    },
    {
      label: t('admin.kpiParticipants'),
      value: stats?.kpi?.totalParticipants ?? 0,
      icon: Users,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: t('admin.kpiSpeakers'),
      value: stats?.kpi?.totalSpeakers ?? 0,
      icon: Mic2,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: t('admin.kpiPending'),
      value: stats?.kpi?.pendingRegistrations ?? 0,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('admin.dashboardTitle')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.dashboardDesc')}</p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="flex items-center gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                  <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{item.value}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Bar Chart: Participants per Event */}
        <Card className="lg:col-span-7">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            {t('admin.chartParticipantsPerEvent')}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.participantsPerEvent || []} margin={{ top: 8, right: 16, left: -12, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={55} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="approved" name={t('status.approved')} fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name={t('status.pending')} fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Pie Chart: Category Distribution */}
        <Card className="lg:col-span-5">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            {t('admin.chartCategoryDistribution')}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.categoryDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={85}
                  label
                >
                  {(stats?.categoryDistribution || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Line Chart: Registrations per Month */}
        <Card className="lg:col-span-12">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            {t('admin.chartRegistrationsPerMonth')}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.registrationsPerMonth || []} margin={{ top: 8, right: 24, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  name={t('admin.kpiParticipants')}
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
