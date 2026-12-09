/**
 * Local SVG data-URI generators (zero external image hotlinks).
 * Provides crisp academic avatars, event posters, payment receipts, and FST crest.
 */

const AVATAR_PALETTES = [
  ['#1e3a8a', '#3b82f6'],
  ['#0f766e', '#14b8a6'],
  ['#4338ca', '#6366f1'],
  ['#0369a1', '#38bdf8'],
  ['#7c2d12', '#f97316'],
  ['#065f46', '#10b981'],
  ['#3730a3', '#818cf8'],
  ['#1e40af', '#2563eb'],
];

const POSTER_PALETTES = {
  1: { bg1: '#1e3a8a', bg2: '#1d4ed8', accent: '#60a5fa', label: 'SEMINAR NASIONAL' },
  2: { bg1: '#0f172a', bg2: '#1e40af', accent: '#38bdf8', label: 'INTERNATIONAL SEMINAR' },
  3: { bg1: '#064e3b', bg2: '#047857', accent: '#34d399', label: 'WORKSHOP' },
  4: { bg1: '#312e81', bg2: '#4338ca', accent: '#a5b4fc', label: 'WEBINAR SERIES' },
  5: { bg1: '#172554', bg2: '#0369a1', accent: '#fbbf24', label: 'CONFERENCE & CALL FOR PAPERS' },
};

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getInitials(name = 'FST') {
  const cleaned = name
    .replace(/(Prof\.|Dr\.|Ir\.|H\.|Hj\.|S\.Si\.|S\.Kom\.|M\.Si\.|M\.Kom\.|M\.T\.|M\.Sc\.|Ph\.D\.|Eng\.)/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function generateSpeakerAvatar(name, index = 0) {
  const [c1, c2] = AVATAR_PALETTES[index % AVATAR_PALETTES.length];
  const initials = escapeXml(getInitials(name));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" rx="24" fill="url(#g)"/>
    <circle cx="195" cy="45" r="56" fill="#ffffff" fill-opacity="0.08"/>
    <circle cx="38" cy="205" r="44" fill="#ffffff" fill-opacity="0.08"/>
    <text x="120" y="136" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="78" font-weight="700">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateEventPoster(title, categoryId = 1, subtitle = 'Fakultas Sains & Teknologi') {
  const p = POSTER_PALETTES[categoryId] || POSTER_PALETTES[1];
  const words = String(title || 'Kegiatan FST').split(' ');
  const line1 = escapeXml(words.slice(0, 4).join(' '));
  const line2 = escapeXml(words.slice(4, 9).join(' '));
  const sub = escapeXml(subtitle.slice(0, 48));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <circle cx="690" cy="85" r="150" fill="${p.accent}" fill-opacity="0.14"/>
    <circle cx="110" cy="390" r="120" fill="${p.accent}" fill-opacity="0.10"/>
    <rect x="48" y="46" width="270" height="34" rx="17" fill="#ffffff" fill-opacity="0.16"/>
    <text x="68" y="68" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.2">${escapeXml(p.label)}</text>
    <text x="48" y="180" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="36" font-weight="800">${line1}</text>
    <text x="48" y="230" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="32" font-weight="700">${line2}</text>
    <rect x="48" y="265" width="84" height="5" rx="2.5" fill="${p.accent}"/>
    <text x="48" y="310" fill="#e2e8f0" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="18" font-weight="500">${sub}</text>
    <text x="48" y="405" fill="#cbd5e1" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="600">FAKULTAS SAINS DAN TEKNOLOGI • SIMPOSIUM FST</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generatePaymentProofSample(refCode = 'VA-FST-2026-001', amountText = 'Rp 150.000', senderName = 'Peserta FST') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <rect width="520" height="340" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <rect width="520" height="64" rx="12" fill="#1e3a8a"/>
    <rect y="52" width="520" height="12" fill="#1e3a8a"/>
    <text x="24" y="40" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="18" font-weight="700">BUKTI TRANSFER PEMBAYARAN</text>
    <rect x="370" y="18" width="126" height="28" rx="14" fill="#10b981"/>
    <text x="433" y="37" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700">BERHASIL</text>
    <text x="24" y="104" fill="#64748b" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12">Nomor Referensi</text>
    <text x="24" y="126" fill="#0f172a" font-family="monospace" font-size="16" font-weight="700">${escapeXml(refCode)}</text>
    <text x="24" y="166" fill="#64748b" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12">Pengirim</text>
    <text x="24" y="188" fill="#0f172a" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="15" font-weight="600">${escapeXml(senderName)}</text>
    <text x="24" y="228" fill="#64748b" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12">Tujuan</text>
    <text x="24" y="250" fill="#0f172a" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="15" font-weight="600">Rekening Virtual Fakultas Sains &amp; Teknologi</text>
    <line x1="24" y1="274" x2="496" y2="274" stroke="#e2e8f0" stroke-width="1.5"/>
    <text x="24" y="308" fill="#475569" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="600">Total Nominal</text>
    <text x="496" y="308" text-anchor="end" fill="#1e3a8a" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="20" font-weight="800">${escapeXml(amountText)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Minimal valid single-page PDF encoded in base64 for realistic mock paper downloads/previews.
 */
export const SAMPLE_PDF_DATA_URI = (() => {
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 138 >> stream
BT
/F1 16 Tf
72 720 Td
(Fakultas Sains dan Teknologi - Prosiding Konferensi) Tj
0 -28 Td
/F1 12 Tf
(Dokumen Makalah Ilmiah - Simposium FST 2026) Tj
ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000431 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
499
%%EOF`;
  const base64 = typeof btoa !== 'undefined' ? btoa(pdfContent) : '';
  return `data:application/pdf;base64,${base64}`;
})();
