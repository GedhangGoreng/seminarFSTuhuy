import { forwardRef } from 'react';
import { Award } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

/**
 * Official FST Academic Certificate template (Landscape A4 aspect ratio).
 * Per project constraint: NO QR Code on certificates.
 */
const CertificatePreview = forwardRef(({ certificate, lang = 'id' }, ref) => {
  if (!certificate) return null;

  const participantName = certificate.participant?.name || '-';
  const institution = certificate.participant?.institution || 'Fakultas Sains dan Teknologi';
  const eventTitle = certificate.template?.event_title || certificate.event?.title || '-';
  const eventDateText = certificate.event?.event_date
    ? formatDate(certificate.event.event_date, lang)
    : '-';
  const issuedDateText = formatDate(
    certificate.issued_at ? certificate.issued_at.slice(0, 10) : certificate.template?.default_issue_date,
    lang
  );

  const headerText =
    certificate.template?.institution_header ||
    'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI';
  const facultyText =
    certificate.template?.faculty_name || 'FAKULTAS SAINS DAN TEKNOLOGI';
  const signatoryName =
    certificate.template?.signatory_name || 'Prof. Dr. H. Ahmad Zulkarnain, M.Si.';
  const signatoryTitle =
    certificate.template?.signatory_title || 'Dekan Fakultas Sains dan Teknologi';
  const city = certificate.template?.city || 'Malang';

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[920px] overflow-hidden bg-white p-6 sm:p-10 text-slate-900 shadow-lg"
      style={{ aspectRatio: '297 / 210' }}
    >
      {/* Outer decorative borders */}
      <div className="pointer-events-none absolute inset-3 border-4 border-academic-900" />
      <div className="pointer-events-none absolute inset-5 border border-amber-500/80" />

      {/* Corner ornaments */}
      <div className="pointer-events-none absolute left-5 top-5 h-8 w-8 border-l-4 border-t-4 border-amber-500" />
      <div className="pointer-events-none absolute right-5 top-5 h-8 w-8 border-r-4 border-t-4 border-amber-500" />
      <div className="pointer-events-none absolute bottom-5 left-5 h-8 w-8 border-b-4 border-l-4 border-amber-500" />
      <div className="pointer-events-none absolute bottom-5 right-5 h-8 w-8 border-b-4 border-r-4 border-amber-500" />

      <div className="relative z-10 flex h-full flex-col items-center justify-between px-4 py-4 text-center">
        {/* Top Institutional Header */}
        <div className="space-y-1">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-academic-800 bg-academic-50 text-academic-800">
            <Award className="h-6 w-6" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 sm:text-xs">
            {headerText}
          </p>
          <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-academic-900 sm:text-base">
            {facultyText}
          </p>
        </div>

        {/* Certificate Title & Number */}
        <div className="my-2 space-y-1">
          <h2 className="font-serif text-3xl font-bold tracking-wide text-academic-900 sm:text-4xl">
            {lang === 'en' ? 'CERTIFICATE' : 'SERTIFIKAT'}
          </h2>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            No. {certificate.certificate_number}
          </p>
        </div>

        {/* Recipient */}
        <div className="max-w-2xl space-y-2">
          <p className="text-xs text-slate-600 sm:text-sm">
            {lang === 'en' ? 'This certificate is proudly awarded to:' : 'Diberikan dengan hormat kepada:'}
          </p>
          <p className="border-b-2 border-academic-800/30 pb-1 font-serif text-2xl font-bold text-academic-900 sm:text-3xl">
            {participantName}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {institution}
          </p>
          <p className="pt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {lang === 'en'
              ? 'For active participation as a Participant in the academic event:'
              : 'Atas partisipasi aktif sebagai Peserta dalam kegiatan ilmiah:'}
          </p>
          <p className="text-sm font-extrabold text-slate-900 sm:text-lg">
            &ldquo;{eventTitle}&rdquo;
          </p>
          <p className="text-xs text-slate-500">
            {lang === 'en' ? `Held on ${eventDateText}` : `Diselenggarakan pada tanggal ${eventDateText}`}
          </p>
        </div>

        {/* Signature Block (No QR Code) */}
        <div className="mt-3 flex w-full items-end justify-between px-6 sm:px-12">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 rounded-lg border border-academic-200 bg-academic-50/70 px-3 py-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-academic-900">
                FST OFFICIAL ARCHIVE
              </span>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-slate-600">
              {city}, {issuedDateText}
            </p>
            <p className="text-xs font-semibold text-slate-700">{signatoryTitle}</p>
            {/* Stylized handwritten SVG signature */}
            <svg
              viewBox="0 0 180 48"
              className="mx-auto my-1 h-10 w-36 text-academic-900"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14 36 C28 12, 42 10, 48 30 C52 40, 65 14, 78 24 C90 32, 96 14, 112 22 C126 28, 140 16, 166 20"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M20 40 C60 36, 110 34, 158 36"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeOpacity="0.55"
              />
            </svg>
            <p className="text-xs font-bold text-slate-900 underline decoration-slate-400 underline-offset-4 sm:text-sm">
              {signatoryName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

CertificatePreview.displayName = 'CertificatePreview';
export default CertificatePreview;
