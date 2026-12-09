import { useEffect, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getRegistrations } from '../../services/registrationService';
import { getEventReportSummary } from '../../services/reportService';
import { exportToExcel } from '../../utils/exportExcel';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatShortDate } from '../../utils/formatDate';

export default function AdminReportsPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [rows, setRows] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getEventReportSummary(), getRegistrations()])
      .then(([summary, regs]) => {
        setRows(summary);
        setRegistrations(regs);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleExportParticipants = () => {
    const excelRows = registrations.map((r, idx) => ({
      No: idx + 1,
      Nama: r.user?.name || '-',
      'NIM/NIP': r.user?.nim_nip || '-',
      Email: r.user?.email || '-',
      Telepon: r.user?.phone || '-',
      Institusi: r.user?.institution || '-',
      Kegiatan: r.event?.title || '-',
      'Tanggal Kegiatan': r.event?.event_date || '-',
      'Status Pendaftaran': r.status,
      'Status Pembayaran': r.payment_status,
      Kehadiran: r.attendance,
      'Nomor Sertifikat': r.certificate?.certificate_number || '-',
    }));

    exportToExcel(excelRows, 'Data Peserta FST', 'laporan-peserta-fst-2026.xlsx');
    toast.success(t('admin.exportSuccess'));
  };

  const chartData = rows.map((r) => ({
    name: r.title.length > 22 ? `${r.title.slice(0, 20)}...` : r.title,
    approved: r.approved,
    present: r.present,
    pending: r.pending,
  }));

  const columns = [
    {
      key: 'title',
      label: t('admin.eventTitle'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">
            {formatShortDate(r.event_date, language)} ·{' '}
            {r.category ? (language === 'en' ? r.category.name_en : r.category.name_id) : '-'}
          </p>
        </div>
      ),
    },
    { key: 'total_registrants', label: t('admin.kpiParticipants') },
    { key: 'approved', label: t('status.approved') },
    { key: 'pending', label: t('status.pending') },
    { key: 'present', label: t('status.present') },
    {
      key: 'revenue',
      label: t('common.fee'),
      render: (r) => <span className="font-semibold">{formatCurrency(r.revenue, language)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.reports')}</h1>
        <Button variant="success" onClick={handleExportParticipants} disabled={registrations.length === 0}>
          <FileSpreadsheet className="h-4 w-4" />
          {t('admin.exportExcel')}
        </Button>
      </div>

      <Card>
        <h2 className="mb-4 text-base font-bold text-slate-900">
          {t('admin.chartParticipantsPerEvent')}
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={55} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="approved" name={t('status.approved')} fill="#1d4ed8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="present" name={t('status.present')} fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name={t('status.pending')} fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Table columns={columns} data={rows} loading={loading} />
    </div>
  );
}
