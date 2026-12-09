import { useEffect, useRef, useState } from 'react';
import { Award, Download, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import CertificatePreview from '../../components/shared/CertificatePreview';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { getCertificatesByUser } from '../../services/certificateService';
import { formatDate } from '../../utils/formatDate';
import { downloadCertificatePdf } from '../../utils/generateCertificate';

export default function ParticipantCertificatesPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewCert, setPreviewCert] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const certRef = useRef(null);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    getCertificatesByUser(user.id)
      .then(setCertificates)
      .finally(() => setLoading(false));
  }, [user?.id]);

  const handleDownload = async (cert) => {
    setPreviewCert(cert);
    setDownloadingId(cert.id);
    // Allow modal DOM to render before html2canvas capture
    setTimeout(async () => {
      try {
        await downloadCertificatePdf(
          certRef.current,
          `Sertifikat-${cert.certificate_number.replace(/\//g, '-')}.pdf`
        );
        toast.success(t('participant.downloadPdf'));
      } catch {
        toast.error(t('errors.generic'));
      } finally {
        setDownloadingId(null);
      }
    }, 250);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('participant.certPageTitle')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('participant.certPageDesc')}</p>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : certificates.length === 0 ? (
        <EmptyState icon={Award} title={t('participant.noCertificates')} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certificates.map((cert) => (
            <Card key={cert.id} hover className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    <Award className="h-3.5 w-3.5" />
                    {cert.certificate_number}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDate(cert.issued_at?.slice(0, 10), language)}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900">{cert.event?.title}</h2>
                <p className="text-xs text-slate-500">
                  {t('participant.issuedDate')}: {formatDate(cert.issued_at?.slice(0, 10), language)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setPreviewCert(cert)}
                >
                  <Eye className="h-4 w-4" />
                  {t('common.preview')}
                </Button>
                <Button
                  size="sm"
                  loading={downloadingId === cert.id}
                  onClick={() => handleDownload(cert)}
                >
                  <Download className="h-4 w-4" />
                  {t('participant.downloadPdf')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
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
              <Button
                loading={downloadingId === previewCert.id}
                onClick={() => handleDownload(previewCert)}
              >
                <Download className="h-4 w-4" />
                {t('participant.downloadPdf')}
              </Button>
            )}
          </>
        }
      >
        <div className="overflow-x-auto bg-slate-100 p-3 rounded-xl">
          <CertificatePreview ref={certRef} certificate={previewCert} lang={language} />
        </div>
      </Modal>
    </div>
  );
}
