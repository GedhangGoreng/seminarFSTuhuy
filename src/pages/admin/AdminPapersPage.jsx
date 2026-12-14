import { useEffect, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { downloadPaperFile, getPapers, updatePaperStatus } from '../../services/paperService';
import { formatDateTime } from '../../utils/formatDate';

export default function AdminPapersPage() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [papers, setPapers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [previewPaper, setPreviewPaper] = useState(null);

  const loadData = () => {
    setLoading(true);
    getPapers({ search, status: statusFilter })
      .then(setPapers)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, statusFilter]);

  const handleStatusChange = async (paperId, nextStatus) => {
    try {
      await updatePaperStatus(paperId, nextStatus);
      toast.success(t('common.save'));
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, t('errors.generic')));
    }
  };

  const columns = [
    {
      key: 'title',
      label: t('participant.paperTitle'),
      render: (r) => (
        <div className="max-w-sm">
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">
            {r.author?.name} · {r.event?.title}
          </p>
        </div>
      ),
    },
    {
      key: 'file',
      label: 'PDF',
      render: (r) => (
        <button
          type="button"
          onClick={() =>
            downloadPaperFile(r.id, r.file_name).catch((err) =>
              toast.error(getErrorMessage(err, t('errors.generic')))
            )
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-academic-700 hover:underline"
        >
          <Download className="h-3.5 w-3.5" />
          {r.file_name}
        </button>
      ),
    },
    {
      key: 'uploaded_at',
      label: t('common.date'),
      render: (r) => <span className="text-xs text-slate-600">{formatDateTime(r.uploaded_at)}</span>,
    },
    {
      key: 'status',
      label: t('common.status'),
      render: (r) => (
        <select
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          aria-label={t('common.status')}
        >
          <option value="submitted">{t('status.submitted')}</option>
          <option value="accepted">{t('status.accepted')}</option>
          <option value="revision">{t('status.revision')}</option>
          <option value="rejected">{t('status.rejected')}</option>
        </select>
      ),
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => setPreviewPaper(r)}>
          <Eye className="h-3.5 w-3.5" />
          {t('common.detail')}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.managePapers')}</h1>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <Input
            leftIcon={Search}
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'submitted', label: t('status.submitted') },
              { value: 'accepted', label: t('status.accepted') },
              { value: 'revision', label: t('status.revision') },
              { value: 'rejected', label: t('status.rejected') },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={papers} loading={loading} />

      <Modal
        isOpen={Boolean(previewPaper)}
        onClose={() => setPreviewPaper(null)}
        title={t('admin.paperReviewTitle')}
        subtitle={previewPaper?.event?.title}
        size="lg"
      >
        {previewPaper && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">{previewPaper.author?.name}</p>
                <p className="text-xs text-slate-500">{previewPaper.author?.institution}</p>
              </div>
              <StatusBadge status={previewPaper.status} />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{previewPaper.title}</h3>
              <p className="mt-1 text-xs font-semibold text-academic-700">
                {t('participant.paperKeywords')}: {previewPaper.keywords}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              {previewPaper.abstract}
            </div>

            <div className="flex justify-between pt-2">
              <a
                href={previewPaper.file_data}
                download={previewPaper.file_name}
                className="inline-flex items-center gap-2 rounded-lg border border-academic-300 bg-academic-50 px-4 py-2 text-sm font-semibold text-academic-800 hover:bg-academic-100"
              >
                <Download className="h-4 w-4" />
                {t('common.download')} ({previewPaper.file_name})
              </a>
              <Button variant="secondary" onClick={() => setPreviewPaper(null)}>
                {t('common.close')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
