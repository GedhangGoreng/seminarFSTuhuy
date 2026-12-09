import { useEffect, useRef, useState } from 'react';
import { Award, Download, Eye, Save, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import CertificatePreview from '../../components/shared/CertificatePreview';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import Tabs from '../../components/ui/Tabs';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  bulkIssueCertificates,
  getCertificates,
  getCertificateTemplate,
  issueCertificate,
  saveCertificateTemplate,
} from '../../services/certificateService';
import { getEvents } from '../../services/eventService';
import { getRegistrations } from '../../services/registrationService';
import { formatDate } from '../../utils/formatDate';
import { downloadCertificatePdf } from '../../utils/generateCertificate';

export default function AdminCertificatesPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('issued');
  const [events, setEvents] = useState([]);
  const [eventFilter, setEventFilter] = useState('all');
  const [certificates, setCertificates] = useState([]);
  const [eligibleRegs, setEligibleRegs] = useState([]);
  const [template, setTemplate] = useState({
    institution_header: '',
    faculty_name: '',
    signatory_name: '',
    signatory_title: '',
    city: '',
    default_issue_date: '',
  });
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [previewCert, setPreviewCert] = useState(null);
  const certRef = useRef(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getEvents({ includeAllStatuses: true }),
      getCertificates({ event_id: eventFilter }),
      getRegistrations({ event_id: eventFilter, attendance: 'present' }),
      getCertificateTemplate(),
    ])
      .then(([evList, certList, regList, tpl]) => {
        setEvents(evList);
        setCertificates(certList);
        const unissued = regList.filter(
          (r) => !certList.some((c) => c.registration_id === r.id)
        );
        setEligibleRegs(unissued);
        setTemplate(tpl);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [eventFilter]);

  const handleBulkIssue = async () => {
    setIssuing(true);
    try {
      const issued = await bulkIssueCertificates(eventFilter, template.default_issue_date);
      toast.success(t('admin.bulkIssueSuccess', { count: issued.length }));
      loadData();
    } finally {
      setIssuing(false);
    }
  };

  const handleIndividualIssue = async (regId) => {
    setIssuing(true);
    try {
      await issueCertificate(regId, template.default_issue_date);
      toast.success(t('common.save'));
      loadData();
    } finally {
      setIssuing(false);
    }
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    await saveCertificateTemplate(template);
    toast.success(t('common.save'));
    loadData();
  };

  const handleDownload = async (cert) => {
    setPreviewCert(cert);
    setTimeout(async () => {
      try {
        await downloadCertificatePdf(
          certRef.current,
          `Sertifikat-${cert.certificate_number.replace(/\//g, '-')}.pdf`
        );
      } catch {
        toast.error(t('errors.generic'));
      }
    }, 250);
  };

  const issuedColumns = [
    {
      key: 'certificate_number',
      label: t('participant.certNumber'),
      render: (r) => <span className="font-mono text-xs font-bold text-academic-800">{r.certificate_number}</span>,
    },
    {
      key: 'participant',
      label: t('roles.peserta'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.participant?.name}</p>
          <p className="text-xs text-slate-500">{r.participant?.institution}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: t('nav.events'),
      render: (r) => <span className="text-xs font-semibold">{r.event?.title}</span>,
    },
    {
      key: 'issued_at',
      label: t('participant.issuedDate'),
      render: (r) => <span className="text-xs">{formatDate(r.issued_at?.slice(0, 10), language)}</span>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setPreviewCert(r)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" onClick={() => handleDownload(r)}>
            <Download className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const eligibleColumns = [
    {
      key: 'user',
      label: t('roles.peserta'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.user?.name}</p>
          <p className="text-xs text-slate-500">{r.user?.nim_nip}</p>
        </div>
      ),
    },
    {
      key: 'event',
      label: t('nav.events'),
      render: (r) => <span className="text-xs font-semibold">{r.event?.title}</span>,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <Button size="sm" loading={issuing} onClick={() => handleIndividualIssue(r.id)}>
          <Award className="h-3.5 w-3.5" />
          {t('admin.issueIndividual')}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageCertificates')}</h1>
        {eligibleRegs.length > 0 && (
          <Button loading={issuing} onClick={handleBulkIssue}>
            <Sparkles className="h-4 w-4" />
            {t('admin.bulkIssue')} ({eligibleRegs.length})
          </Button>
        )}
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'issued', label: t('admin.issuedCertificates'), count: certificates.length },
          { id: 'eligible', label: t('admin.eligibleAttendance'), count: eligibleRegs.length },
          { id: 'template', label: t('admin.templateSettings') },
        ]}
      />

      {activeTab !== 'template' && (
        <div className="max-w-md">
          <Select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            options={[
              { value: 'all', label: `${t('common.all')} ${t('nav.events')}` },
              ...events.map((ev) => ({ value: String(ev.id), label: ev.title })),
            ]}
          />
        </div>
      )}

      {activeTab === 'issued' && (
        <Table columns={issuedColumns} data={certificates} loading={loading} />
      )}

      {activeTab === 'eligible' && (
        <Table columns={eligibleColumns} data={eligibleRegs} loading={loading} />
      )}

      {activeTab === 'template' && (
        <Card className="max-w-2xl">
          <form onSubmit={handleSaveTemplate} className="space-y-4">
            <Input
              label={t('admin.institutionHeader')}
              value={template.institution_header || ''}
              onChange={(e) => setTemplate({ ...template, institution_header: e.target.value })}
            />
            <Input
              label={t('admin.facultyName')}
              value={template.faculty_name || ''}
              onChange={(e) => setTemplate({ ...template, faculty_name: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('admin.signatoryName')}
                value={template.signatory_name || ''}
                onChange={(e) => setTemplate({ ...template, signatory_name: e.target.value })}
              />
              <Input
                label={t('admin.signatoryTitle')}
                value={template.signatory_title || ''}
                onChange={(e) => setTemplate({ ...template, signatory_title: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('admin.city')}
                value={template.city || ''}
                onChange={(e) => setTemplate({ ...template, city: e.target.value })}
              />
              <Input
                label={t('admin.issueDate')}
                type="date"
                value={template.default_issue_date || ''}
                onChange={(e) => setTemplate({ ...template, default_issue_date: e.target.value })}
              />
            </div>
            <Button type="submit">
              <Save className="h-4 w-4" />
              {t('common.save')}
            </Button>
          </form>
        </Card>
      )}

      <Modal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={t('participant.certPreview')}
        subtitle={previewCert?.certificate_number}
        size="2xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreviewCert(null)}>
              {t('common.close')}
            </Button>
            {previewCert && (
              <Button onClick={() => handleDownload(previewCert)}>
                <Download className="h-4 w-4" />
                {t('participant.downloadPdf')}
              </Button>
            )}
          </>
        }
      >
        <div className="overflow-x-auto rounded-xl bg-slate-100 p-3">
          <CertificatePreview ref={certRef} certificate={previewCert} lang={language} />
        </div>
      </Modal>
    </div>
  );
}
