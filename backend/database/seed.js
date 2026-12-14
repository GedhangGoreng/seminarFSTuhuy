import bcrypt from 'bcrypt';
import fs from 'fs/promises';
import path from 'path';
import { pool } from '../src/config/db.js';
import { env } from '../src/config/env.js';

function relativeDate(daysOffset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function relativeMysqlDatetime(daysOffset, time = '09:00:00') {
  return `${relativeDate(daysOffset)} ${time}`;
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makePosterSvg(title, categoryId, theme) {
  const palettes = {
    1: { bg1: '#1e3a8a', bg2: '#1d4ed8', accent: '#60a5fa', label: 'SEMINAR NASIONAL' },
    2: { bg1: '#0f172a', bg2: '#1e40af', accent: '#38bdf8', label: 'INTERNATIONAL SEMINAR' },
    3: { bg1: '#064e3b', bg2: '#047857', accent: '#34d399', label: 'WORKSHOP' },
    4: { bg1: '#312e81', bg2: '#4338ca', accent: '#a5b4fc', label: 'WEBINAR SERIES' },
    5: { bg1: '#172554', bg2: '#0369a1', accent: '#fbbf24', label: 'CONFERENCE & CALL FOR PAPERS' },
  };
  const pal = palettes[categoryId] || palettes[1];
  const shortTitle = title.length > 52 ? `${title.slice(0, 49)}...` : title;
  const shortTheme = theme.length > 68 ? `${theme.slice(0, 65)}...` : theme;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.bg1}"/>
      <stop offset="100%" stop-color="${pal.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <circle cx="710" cy="80" r="140" fill="${pal.accent}" opacity="0.14"/>
  <circle cx="90" cy="390" r="120" fill="${pal.accent}" opacity="0.1"/>
  <rect x="48" y="48" width="270" height="32" rx="16" fill="${pal.accent}" opacity="0.22"/>
  <text x="64" y="69" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#ffffff" letter-spacing="1.4">${escapeXml(pal.label)}</text>
  <text x="48" y="165" font-family="Arial,sans-serif" font-size="30" font-weight="800" fill="#ffffff">${escapeXml(shortTitle.slice(0, 28))}</text>
  <text x="48" y="206" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#e2e8f0">${escapeXml(shortTitle.slice(28))}</text>
  <text x="48" y="265" font-family="Arial,sans-serif" font-size="16" fill="#cbd5e1">${escapeXml(shortTheme)}</text>
  <line x1="48" y1="350" x2="752" y2="350" stroke="#ffffff" stroke-opacity="0.2"/>
  <text x="48" y="388" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#ffffff">FAKULTAS SAINS DAN TEKNOLOGI</text>
  <text x="48" y="410" font-family="Arial,sans-serif" font-size="13" fill="#cbd5e1">SIMPOSIUM FST · Portal Seminar &amp; Konferensi</text>
</svg>`;
}

function makeAvatarSvg(name, idx) {
  const palettes = [
    ['#1e3a8a', '#3b82f6'],
    ['#0f766e', '#14b8a6'],
    ['#4338ca', '#6366f1'],
    ['#0369a1', '#38bdf8'],
    ['#7c2d12', '#f97316'],
    ['#065f46', '#10b981'],
    ['#3730a3', '#818cf8'],
    ['#1e40af', '#2563eb'],
  ];
  const [c1, c2] = palettes[idx % palettes.length];
  const cleaned = name
    .replace(/(Prof\.|Dr\.|Ir\.|H\.|Hj\.|S\.Si\.|S\.Kom\.|M\.Si\.|M\.Kom\.|M\.T\.|M\.Sc\.|Ph\.D\.|Eng\.)/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const initials = parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : (parts[0]?.slice(0, 2).toUpperCase() || 'FS');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="av" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="48" fill="url(#av)"/>
  <circle cx="195" cy="45" r="40" fill="#ffffff" opacity="0.1"/>
  <text x="120" y="138" text-anchor="middle" font-family="Arial,sans-serif" font-size="76" font-weight="800" fill="#ffffff">${escapeXml(initials)}</text>
</svg>`;
}

function makePaymentSvg(refCode, amount, payer) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
  <rect width="480" height="300" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
  <rect width="480" height="58" rx="16" fill="#1e3a8a"/>
  <text x="24" y="36" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#ffffff">BUKTI TRANSFER VIRTUAL ACCOUNT FST</text>
  <text x="24" y="100" font-family="Arial,sans-serif" font-size="13" fill="#64748b">No. Referensi</text>
  <text x="24" y="122" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#0f172a">${escapeXml(refCode)}</text>
  <text x="24" y="160" font-family="Arial,sans-serif" font-size="13" fill="#64748b">Pengirim</text>
  <text x="24" y="182" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#0f172a">${escapeXml(payer)}</text>
  <text x="24" y="220" font-family="Arial,sans-serif" font-size="13" fill="#64748b">Nominal Transfer</text>
  <text x="24" y="246" font-family="Arial,sans-serif" font-size="22" font-weight="800" fill="#047857">${escapeXml(amount)}</text>
  <rect x="330" y="210" width="120" height="34" rx="17" fill="#d1fae5"/>
  <text x="390" y="232" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#065f46">BERHASIL</text>
</svg>`;
}

function makeMinimalPdf(title, author) {
  const safeText = (s) => String(s).replace(/[()\\]/g, '').slice(0, 72);
  const stream = `BT\n/F1 16 Tf\n50 750 Td\n(${safeText(title)}) Tj\n0 -28 Td\n/F1 12 Tf\n(Author: ${safeText(author)}) Tj\n0 -22 Td\n(Fakultas Sains dan Teknologi - Conference Paper Archive) Tj\nET`;
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

async function ensureUploadDirs() {
  for (const sub of ['posters', 'speakers', 'payments', 'papers']) {
    await fs.mkdir(path.join(env.uploadsDir, sub), { recursive: true });
  }
}

async function seed() {
  console.log('Starting idempotent database seed...');
  await ensureUploadDirs();

  const adminHash = await bcrypt.hash('admin123', 10);
  const panitiaHash = await bcrypt.hash('panitia123', 10);
  const pesertaHash = await bcrypt.hash('peserta123', 10);

  const users = [
    [1, 'Dr. Hendra Kusuma, M.Kom.', '197804122005011002', 'admin@fst.ac.id', '081234560001', 'Fakultas Sains dan Teknologi', adminHash, 'admin', 1, relativeMysqlDatetime(-180)],
    [2, 'Rina Rahmawati, S.Kom., M.T.', '198609202014042001', 'panitia@fst.ac.id', '081234560002', 'Fakultas Sains dan Teknologi', panitiaHash, 'admin', 1, relativeMysqlDatetime(-170)],
    [3, 'Ahmad Fauzan Pratama', '220605110045', 'peserta@fst.ac.id', '081298765432', 'Universitas Islam Negeri — FST', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-120)],
    [4, 'Siti Nurhaliza Putri', '220605110046', 'siti.nurhaliza@student.fst.ac.id', '081345678901', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-115)],
    [5, 'Budi Santoso, S.Si., M.Sc.', '199103152019031004', 'budi.santoso@lipi.go.id', '081567890123', 'BRIN Pusat Riset Informatika', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-110)],
    [6, 'Dewi Lestari Anggraini', '210602110018', 'dewi.lestari@student.fst.ac.id', '082134567890', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-105)],
    [7, 'Rizky Ramadhan Wijaya', '220605110072', 'rizky.ramadhan@its.ac.id', '085234567891', 'Institut Teknologi Sepuluh Nopember', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-100)],
    [8, 'Nadia Permata Sari', '230603110011', 'nadia.permata@ub.ac.id', '085678901234', 'Universitas Brawijaya', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-95)],
    [9, 'Fajar Nugroho, M.Kom.', '199407102022031003', 'fajar.nugroho@ugm.ac.id', '081789012345', 'Universitas Gadjah Mada', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-90)],
    [10, 'Putri Amelia Kartika', '220604110033', 'putri.amelia@student.fst.ac.id', '081890123456', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-85)],
    [11, 'Dimas Arya Mahendra', '210605110089', 'dimas.arya@itb.ac.id', '081901234567', 'Institut Teknologi Bandung', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-80)],
    [12, 'Aulia Azzahra Hakim', '220601110024', 'aulia.azzahra@student.fst.ac.id', '082212345678', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-75)],
    [13, 'Muhammad Iqbal Syahputra', '230605110051', 'iqbal.syahputra@ui.ac.id', '082323456789', 'Universitas Indonesia', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-70)],
    [14, 'Laila Fitria Rahma', '220606110015', 'laila.fitria@student.fst.ac.id', '085334567890', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-65)],
    [15, 'Bagus Setiawan, S.T., M.T.', '198911052018011007', 'bagus.setiawan@undip.ac.id', '085745678901', 'Universitas Diponegoro', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-60)],
    [16, 'Clarissa Evelyna Tan', '210605110102', 'clarissa.tan@binus.ac.id', '087856789012', 'Universitas Bina Nusantara', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-55)],
    [17, 'Hafiz Abdurrahman', '220602110064', 'hafiz.abdurrahman@student.fst.ac.id', '089567890123', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-50)],
    [18, 'Indah Puspita Dewi, M.Si.', '199208172020122005', 'indah.puspita@unair.ac.id', '081178901234', 'Universitas Airlangga', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-45)],
    [19, 'Reza Pahlevi Lubis', '230605110099', 'reza.pahlevi@usu.ac.id', '081289012345', 'Universitas Sumatera Utara', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-40)],
    [20, 'Tania Mariska Putri', '220603110040', 'tania.mariska@student.fst.ac.id', '081390123456', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-30)],
    [21, 'Yusuf Maulana Ibrahim', '210605110037', 'yusuf.maulana@unpad.ac.id', '085201234567', 'Universitas Padjadjaran', pesertaHash, 'peserta', 1, relativeMysqlDatetime(-20)],
    [22, 'Zahra Khairunnisa', '230601110008', 'zahra.khairunnisa@student.fst.ac.id', '087712345678', 'Fakultas Sains dan Teknologi', pesertaHash, 'peserta', 0, relativeMysqlDatetime(-10)],
  ];

  const categories = [
    [1, 'Seminar Nasional', 'National Seminar'],
    [2, 'Seminar Internasional', 'International Seminar'],
    [3, 'Workshop', 'Workshop'],
    [4, 'Webinar', 'Webinar'],
    [5, 'Konferensi', 'Conference'],
  ];

  const rawSpeakers = [
    [1, 'Prof. Dr. Ir. Bambang Riyanto, M.Sc.', 'Institut Teknologi Bandung', 'Guru Besar Kecerdasan Buatan & Sistem Cerdas', 'Peneliti senior di bidang machine learning terapan, visi komputer, dan transformasi digital industri 4.0 dengan lebih dari 120 publikasi bereputasi internasional.'],
    [2, 'Dr. Ratna Sari Dewi, S.Si., M.Kom.', 'Fakultas Sains dan Teknologi', 'Ketua Program Studi Teknik Informatika', 'Pakar rekayasa perangkat lunak berbasis cloud, arsitektur microservices, serta tata kelola data akademik dan keamanan siber perguruan tinggi.'],
    [3, 'Dr. Eng. Arif Wibowo, M.T.', 'BRIN — Pusat Riset Energi & Material', 'Peneliti Ahli Utama Fisika Material', 'Memimpin proyek riset nasional pengembangan material semikonduktor ramah lingkungan dan sel surya generasi baru berbasis perovskit.'],
    [4, 'Prof. Kenji Takahashi, Ph.D.', 'Kyushu Institute of Technology', 'Professor of Applied Data Science', 'Visiting professor dan peneliti internasional dalam bidang big data analytics untuk mitigasi bencana alam dan smart agriculture di kawasan Asia Pasifik.'],
    [5, 'Dr. Maya Puspitasari, M.Si.', 'Universitas Gadjah Mada', 'Lektor Kepala Bioteknologi Lingkungan', 'Fokus penelitian pada bioremediasi limbah industri tekstil dan pemanfaatan mikroalga sebagai sumber bioenergi berkelanjutan.'],
    [6, 'Ir. Aditya Pratama, M.Sc.', 'PT Teknologi Nusantara Digital', 'Principal Cloud & DevSecOps Architect', 'Praktisi industri teknologi dengan 12 tahun pengalaman membangun infrastruktur skala nasional, Kubernetes, dan otomasi CI/CD.'],
    [7, 'Dr. Nurul Hidayah, M.Stat.', 'Fakultas Sains dan Teknologi', 'Dosen & Koordinator Riset Sains Data', 'Aktif mengajar statistika komputasional, pemodelan prediktif, serta analisis spasial untuk kebijakan publik berbasis data.'],
    [8, 'Dr. Farhan Hakim, M.Kom.', 'Universitas Indonesia', 'Kepala Lab Keamanan Informasi & Kriptografi', 'Konsultan keamanan siber sektor perbankan dan akademik dengan spesialisasi Zero Trust Architecture dan forensik digital.'],
  ];

  const speakers = [];
  for (let i = 0; i < rawSpeakers.length; i++) {
    const [id, name, institution, position, bio] = rawSpeakers[i];
    const fileName = `seed-speaker-${id}.svg`;
    await fs.writeFile(path.join(env.uploadsDir, 'speakers', fileName), makeAvatarSvg(name, i), 'utf8');
    speakers.push([id, name, `/uploads/speakers/${fileName}`, institution, position, bio]);
  }

  const rawEvents = [
    [1, 'Seminar Nasional Kecerdasan Buatan & Etika Riset Akademik', 'Akselerasi Inovasi AI yang Bertanggung Jawab di Perguruan Tinggi', 'Seminar nasional tahunan Fakultas Sains dan Teknologi yang mengupas pemanfaatan Generative AI, large language models dalam riset ilmiah, serta kebijakan integritas akademik di era digital.', 1, relativeDate(1), '08:30', '15:30', 'Auditorium Utama Lt. 4, Gedung Fakultas Sains & Teknologi', 0, '', 75000, 250, 'published', relativeMysqlDatetime(-45)],
    [2, 'International Conference on Applied Science & Computing (ICASC 2026)', 'Sustainable Computing, Green Energy, and Smart Systems', 'Konferensi ilmiah tahunan bertaraf internasional bagi dosen, peneliti, dan mahasiswa untuk mempresentasikan makalah riset di bidang komputasi, sains data, fisika material, dan bioteknologi.', 5, relativeDate(12), '08:00', '17:00', 'Hybrid — Aula Rektorat & Zoom Conference Room', 1, 'https://zoom.fst.ac.id/j/icasc-2026', 250000, 300, 'published', relativeMysqlDatetime(-60)],
    [3, 'Workshop Full-Stack Cloud Native & Containerization dengan Docker', 'Hands-on Deployment Aplikasi Modern untuk Mahasiswa FST', 'Pelatihan intensif satu hari bersama praktisi industri membahas containerization, orkestrasi layanan web, monitoring performa, dan praktik CI/CD modern.', 3, relativeDate(7), '09:00', '16:00', 'Lab Rekayasa Perangkat Lunak Lt. 2, Gedung FST', 0, '', 100000, 60, 'published', relativeMysqlDatetime(-30)],
    [4, 'Webinar Nasional Keamanan Siber & Zero Trust di Kampus Digital', 'Melindungi Data Akademik dari Ancaman Phishing dan Ransomware', 'Webinar interaktif gratis bagi civitas akademika dan umum untuk memahami arsitektur Zero Trust, manajemen kredensial, serta studi kasus insiden siber di sektor pendidikan.', 4, relativeDate(4), '13:00', '15:30', 'Online via Zoom Webinar FST', 1, 'https://zoom.fst.ac.id/j/webinar-cyber-fst', 0, 500, 'published', relativeMysqlDatetime(-25)],
    [5, 'Konferensi Nasional Sains Data & Komputasi Matematika (KNSDKM)', 'Big Data Analytics untuk Pembangunan Berkelanjutan', 'Forum ilmiah nasional untuk memublikasikan hasil penelitian statistika terapan, pemodelan matematika, machine learning, dan visualisasi data.', 5, relativeDate(22), '08:30', '16:30', 'Gedung Pascasarjana FST — Ruang Sidang Utama', 0, '', 175000, 180, 'published', relativeMysqlDatetime(-35)],
    [6, 'International Seminar on Green Biotechnology & Bioenergy', 'Bridging Molecular Biology and Renewable Bio-Industry', 'Seminar internasional yang mempertemukan peneliti bioteknologi dari Indonesia dan Jepang untuk membahas inovasi mikroalga, enzim industri, dan pengolahan limbah hayati.', 2, relativeDate(18), '09:00', '14:30', 'Online via Microsoft Teams & YouTube Live FST', 1, 'https://teams.fst.ac.id/l/bioenergy-2026', 0, 400, 'published', relativeMysqlDatetime(-20)],
    [7, 'Workshop Penulisan Artikel Ilmiah Bereputasi Scopus & IEEE', 'Strategi Tembus Jurnal Q1 dan Pengelolaan Referensi Ilmiah', 'Pendampingan teknis penulisan manuskrip, pemilihan jurnal target, teknik parafrasa akademik, serta simulasi respon terhadap komentar reviewer.', 3, relativeDate(28), '09:00', '15:00', 'Ruang Seminar Barat Lt. 3, FST', 0, '', 125000, 80, 'published', relativeMysqlDatetime(-15)],
    [8, 'Webinar Karir Data Analyst & Machine Learning Engineer 2027', 'Membangun Portofolio Proyek Sains Data dari Bangku Kuliah', 'Sesi berbagi pengalaman alumni dan praktisi data science mengenai peta jalan kompetensi, studi kasus wawancara teknis, dan penyusunan portofolio GitHub.', 4, relativeDate(35), '19:00', '21:00', 'Online via Zoom Meeting', 1, 'https://zoom.fst.ac.id/j/career-data-2027', 0, 350, 'published', relativeMysqlDatetime(-10)],
    [9, 'Seminar Nasional Transformasi Digital & Internet of Things (IoT)', 'Implementasi Smart Campus dan Sensor Lingkungan Real-Time', 'Seminar nasional yang membahas perancangan jaringan sensor nirkabel, edge computing, dan dashboard telemetri kampus cerdas.', 1, relativeDate(-28), '08:30', '15:00', 'Auditorium Utama FST', 0, '', 50000, 200, 'published', relativeMysqlDatetime(-90)],
    [10, 'Symposium & Conference on Renewable Materials & Physics (SCRMP)', 'Advanced Nanomaterials for Clean Energy Applications', 'Konferensi ilmiah bidang fisika terapan dan kimia material yang dihadiri oleh akademisi dan peneliti dari 15 perguruan tinggi nasional.', 5, relativeDate(-45), '08:00', '16:30', 'Hybrid — Aula FST & Zoom', 1, 'https://zoom.fst.ac.id/j/scrmp-2026', 200000, 150, 'published', relativeMysqlDatetime(-120)],
    [11, 'Workshop UI/UX Design & Frontend Architecture dengan React', 'Mendesain Sistem Informasi Akademik yang Aksesibel dan Responsif', 'Pelatihan praktik langsung merancang sistem desain, komponen reusable, dan manajemen state aplikasi web modern.', 3, relativeDate(-60), '09:00', '16:00', 'Lab Komputasi Terpadu Lt. 3, FST', 0, '', 0, 50, 'published', relativeMysqlDatetime(-130)],
    [12, 'International Seminar on Digital Forensics & Cyber Resilience', 'Global Collaboration Against Emerging Cyber Threats', 'Forum internasional membahas investigasi forensik digital, respons insiden siber, dan ketahanan infrastruktur kritis.', 2, relativeDate(-75), '09:00', '14:00', 'Online via Zoom International', 1, 'https://zoom.fst.ac.id/j/cyber-resilience', 150000, 300, 'published', relativeMysqlDatetime(-150)],
    [13, 'Symposium Riset Energi Terbarukan FST (Draf Panitia)', 'Kolaborasi Riset Transisi Energi Bersih Nasional', 'Draf agenda simposium riset energi terbarukan yang sedang dalam tahap penyusunan oleh panitia.', 1, relativeDate(50), '09:00', '16:00', 'Auditorium Utama FST', 0, '', 50000, 120, 'draft', relativeMysqlDatetime(-5)],
  ];

  const events = [];
  for (const ev of rawEvents) {
    const [id, title, theme, description, category_id, event_date, start_time, end_time, location, is_online, meeting_url, fee, quota, status, created_at] = ev;
    const fileName = `seed-poster-${id}.svg`;
    await fs.writeFile(path.join(env.uploadsDir, 'posters', fileName), makePosterSvg(title, category_id, theme), 'utf8');
    events.push([id, title, theme, description, category_id, event_date, start_time, end_time, location, is_online, meeting_url, fee, quota, `/uploads/posters/${fileName}`, status, created_at]);
  }

  const eventSpeakers = [
    [1, 1, 1, 'narasumber'], [2, 1, 2, 'narasumber'], [3, 1, 7, 'moderator'], [4, 1, 6, 'panitia'],
    [5, 2, 4, 'narasumber'], [6, 2, 1, 'narasumber'], [7, 2, 3, 'narasumber'], [8, 2, 2, 'moderator'],
    [9, 3, 6, 'narasumber'], [10, 3, 2, 'moderator'],
    [11, 4, 8, 'narasumber'], [12, 4, 7, 'moderator'],
    [13, 5, 7, 'narasumber'], [14, 5, 4, 'narasumber'], [15, 5, 2, 'panitia'],
    [16, 6, 5, 'narasumber'], [17, 6, 3, 'moderator'],
    [18, 7, 1, 'narasumber'], [19, 7, 5, 'narasumber'],
    [20, 8, 7, 'narasumber'], [21, 8, 6, 'moderator'],
    [22, 9, 2, 'narasumber'], [23, 9, 6, 'narasumber'], [24, 9, 7, 'moderator'],
    [25, 10, 3, 'narasumber'], [26, 10, 5, 'narasumber'],
    [27, 11, 2, 'narasumber'], [28, 11, 6, 'moderator'],
    [29, 12, 8, 'narasumber'], [30, 12, 4, 'narasumber'],
  ];

  const schedules = [
    [1, 1, '08:30', '09:00', 'Registrasi Peserta & Pembukaan oleh Dekan FST', 2, 7, 1],
    [2, 1, '09:00', '10:45', 'Keynote Speech: Peta Jalan Riset AI Nasional & Integritas Akademik', 1, 7, 2],
    [3, 1, '11:00', '12:30', 'Pemanfaatan LLM dan Cloud Architecture untuk Riset Mahasiswa', 2, 7, 3],
    [4, 1, '13:30', '15:30', 'Diskusi Panel & Tanya Jawab Etika Penulisan Ilmiah', 1, 7, 4],
    [5, 2, '08:00', '09:00', 'Opening Ceremony & Welcoming Remarks', 2, 2, 1],
    [6, 2, '09:00', '10:30', 'Keynote 1: Applied Data Science for Disaster Resilience', 4, 2, 2],
    [7, 2, '10:45', '12:15', 'Keynote 2: Edge Intelligence and Green Energy Materials', 3, 2, 3],
    [8, 2, '13:15', '17:00', 'Parallel Paper Presentation Sessions (Track A - C)', 1, 2, 4],
    [9, 3, '09:00', '11:30', 'Dasar Kontainerisasi & Penulisan Dockerfile Efisien', 6, 2, 1],
    [10, 3, '13:00', '16:00', 'Hands-on Docker Compose, Reverse Proxy, & CI/CD Pipeline', 6, 2, 2],
    [11, 4, '13:00', '14:30', 'Arsitektur Zero Trust & Mitigasi Serangan Ransomware', 8, 7, 1],
    [12, 4, '14:30', '15:30', 'Simulasi Audit Keamanan & Sesi Tanya Jawab', 8, 7, 2],
    [13, 9, '08:30', '10:30', 'Arsitektur Smart Campus Berbasis IoT', 2, 7, 1],
    [14, 9, '10:45', '12:30', 'Implementasi MQTT & Telemetri Sensor Real-Time', 6, 7, 2],
    [15, 10, '08:30', '12:00', 'Plenary Lecture: Nanomaterials for Photovoltaic Cells', 3, 5, 1],
    [16, 11, '09:00', '12:00', 'Component-Driven UI & Accessibility Standards', 2, 6, 1],
    [17, 12, '09:00', '12:00', 'Incident Response & Memory Forensics', 8, 4, 1],
  ];

  // 30 registrations using DB ENUMs: status('menunggu','diterima','ditolak'), payment_status('belum','menunggu','valid','ditolak'), attendance('belum','hadir','tidak_hadir')
  const rawRegistrations = [
    [1, 3, 1, 'diterima', 'Rp 75.000', 'Ahmad Fauzan Pratama', 'valid', '', 'belum', relativeMysqlDatetime(-14)],
    [2, 3, 2, 'diterima', 'Rp 250.000', 'Ahmad Fauzan Pratama', 'valid', '', 'belum', relativeMysqlDatetime(-12)],
    [3, 3, 3, 'menunggu', 'Rp 100.000', 'Ahmad Fauzan Pratama', 'menunggu', '', 'belum', relativeMysqlDatetime(-3)],
    [4, 3, 5, 'ditolak', 'Rp 100.000', 'Ahmad Fauzan Pratama', 'ditolak', 'Nominal transfer belum sesuai biaya konferensi (Rp 175.000) dan foto bukti buram.', 'belum', relativeMysqlDatetime(-5)],
    [5, 3, 9, 'diterima', 'Rp 50.000', 'Ahmad Fauzan Pratama', 'valid', '', 'hadir', relativeMysqlDatetime(-40)],
    [6, 3, 11, 'diterima', null, 'Ahmad Fauzan Pratama', 'valid', '', 'belum' === 'hadir' ? 'hadir' : 'hadir', relativeMysqlDatetime(-70)],
    [7, 4, 1, 'diterima', 'Rp 75.000', 'Siti Nurhaliza Putri', 'valid', '', 'belum', relativeMysqlDatetime(-15)],
    [8, 5, 2, 'diterima', 'Rp 250.000', 'Budi Santoso', 'valid', '', 'belum', relativeMysqlDatetime(-18)],
    [9, 6, 4, 'diterima', null, 'Dewi Lestari', 'valid', '', 'belum', relativeMysqlDatetime(-6)],
    [10, 7, 2, 'diterima', 'Rp 250.000', 'Rizky Ramadhan', 'valid', '', 'belum', relativeMysqlDatetime(-10)],
    [11, 8, 1, 'menunggu', 'Rp 75.000', 'Nadia Permata Sari', 'menunggu', '', 'belum', relativeMysqlDatetime(-2)],
    [12, 9, 5, 'diterima', 'Rp 175.000', 'Fajar Nugroho', 'valid', '', 'belum', relativeMysqlDatetime(-8)],
    [13, 10, 3, 'menunggu', 'Rp 100.000', 'Putri Amelia Kartika', 'menunggu', '', 'belum', relativeMysqlDatetime(-1)],
    [14, 11, 2, 'menunggu', 'Rp 250.000', 'Dimas Arya Mahendra', 'menunggu', '', 'belum', relativeMysqlDatetime(-2)],
    [15, 12, 6, 'diterima', null, 'Aulia Azzahra Hakim', 'valid', '', 'belum', relativeMysqlDatetime(-7)],
    [16, 13, 1, 'diterima', 'Rp 75.000', 'M. Iqbal Syahputra', 'valid', '', 'belum', relativeMysqlDatetime(-11)],
    [17, 14, 7, 'menunggu', 'Rp 125.000', 'Laila Fitria Rahma', 'menunggu', '', 'belum', relativeMysqlDatetime(-1)],
    [18, 15, 10, 'diterima', 'Rp 200.000', 'Bagus Setiawan', 'valid', '', 'hadir', relativeMysqlDatetime(-60)],
    [19, 16, 9, 'diterima', 'Rp 50.000', 'Clarissa Evelyna Tan', 'valid', '', 'hadir', relativeMysqlDatetime(-38)],
    [20, 17, 12, 'diterima', 'Rp 150.000', 'Hafiz Abdurrahman', 'valid', '', 'hadir', relativeMysqlDatetime(-85)],
    [21, 18, 10, 'diterima', 'Rp 200.000', 'Indah Puspita Dewi', 'valid', '', 'hadir', relativeMysqlDatetime(-58)],
    [22, 19, 11, 'diterima', null, 'Reza Pahlevi Lubis', 'valid', '', 'tidak_hadir', relativeMysqlDatetime(-68)],
    [23, 20, 4, 'diterima', null, 'Tania Mariska Putri', 'valid', '', 'belum', relativeMysqlDatetime(-4)],
    [24, 21, 8, 'diterima', null, 'Yusuf Maulana Ibrahim', 'valid', '', 'belum', relativeMysqlDatetime(-3)],
    [25, 4, 9, 'diterima', 'Rp 50.000', 'Siti Nurhaliza Putri', 'valid', '', 'hadir', relativeMysqlDatetime(-39)],
    [26, 5, 10, 'diterima', 'Rp 200.000', 'Budi Santoso', 'valid', '', 'hadir', relativeMysqlDatetime(-55)],
    [27, 7, 12, 'ditolak', 'Rp 50.000', 'Rizky Ramadhan', 'ditolak', 'Bukti transfer duplikat dengan transaksi lain.', 'tidak_hadir', relativeMysqlDatetime(-82)],
    [28, 9, 1, 'diterima', 'Rp 75.000', 'Fajar Nugroho', 'valid', '', 'belum', relativeMysqlDatetime(-9)],
    [29, 11, 3, 'diterima', 'Rp 100.000', 'Dimas Arya Mahendra', 'valid', '', 'belum', relativeMysqlDatetime(-5)],
    [30, 15, 2, 'diterima', 'Rp 250.000', 'Bagus Setiawan', 'valid', '', 'belum', relativeMysqlDatetime(-13)],
  ];

  const registrations = [];
  for (const reg of rawRegistrations) {
    const [id, user_id, event_id, status, amountText, payer, payment_status, reject_reason, attendance, registered_at] = reg;
    let proofPath = null;
    if (amountText) {
      const fileName = `seed-payment-${id}.svg`;
      const refCode = `VA-FST-2026-${String(id).padStart(3, '0')}`;
      await fs.writeFile(path.join(env.uploadsDir, 'payments', fileName), makePaymentSvg(refCode, amountText, payer), 'utf8');
      proofPath = `/uploads/payments/${fileName}`;
    }
    registrations.push([id, user_id, event_id, status, proofPath, payment_status, reject_reason || null, attendance, registered_at]);
  }

  const rawPapers = [
    [1, 2, 'Optimasi Klasifikasi Citra Penyakit Daun Padi Menggunakan Lightweight Vision Transformer', 'Penelitian ini mengusulkan arsitektur Vision Transformer ringan (MobileViT-FST) untuk deteksi dini penyakit daun padi pada perangkat edge dengan akurasi 96,4% dan latensi inferensi di bawah 38 ms.', 'Vision Transformer, Pertanian Cerdas, Edge Computing, Klasifikasi Citra', 'makalah-icasc-fauzan-2026.pdf', 'Ahmad Fauzan Pratama', 'menunggu', 0, relativeMysqlDatetime(-4)],
    [2, 8, 'Federated Learning Architecture for Privacy-Preserving Hospital Telemetry', 'We present a decentralized federated averaging protocol for multi-clinic IoT health monitoring that guarantees differential privacy without degrading diagnostic recall.', 'Federated Learning, Differential Privacy, Medical IoT, Smart Healthcare', 'federated-learning-telemetry-budi.pdf', 'Budi Santoso', 'diterima', 1, relativeMysqlDatetime(-9)],
    [3, 10, 'Prediksi Beban Listrik Kampus Berbasis LSTM dengan Fitur Cuaca Lokal', 'Model jaringan saraf berulang Long Short-Term Memory diterapkan untuk meramalkan konsumsi listrik harian gedung perkuliahan menggunakan data historis 24 bulan dan variabel suhu mikro.', 'LSTM, Time Series, Efisiensi Energi, Smart Campus', 'lstm-energy-forecast-rizky.pdf', 'Rizky Ramadhan Wijaya', 'revisi', 0, relativeMysqlDatetime(-6)],
    [4, 12, 'Pemodelan Spasial Risiko Banjir Perkotaan Menggunakan XGBoost dan Data DEM', 'Studi komparatif algoritma gradient boosting untuk pemetaan kerawanan banjir di wilayah DAS perkotaan berbasis citra satelit resolusi menengah.', 'XGBoost, Analisis Spasial, Mitigasi Banjir, Sains Data', 'spatial-xgboost-fajar.pdf', 'Fajar Nugroho', 'diterima', 1, relativeMysqlDatetime(-5)],
    [5, 18, 'Sintesis Nanopartikel TiO2 Terdoping Nitrogen untuk Fotokatalisis Limbah Pewarna', 'Karakterisasi morfologi dan aktivitas fotokatalitik TiO2-N di bawah sinar tampak guna mendegradasi zat warna metilen biru secara efisien.', 'Nanopartikel TiO2, Fotokatalisis, Material Terbarukan', 'tio2-photocatalysis-bagus.pdf', 'Bagus Setiawan', 'ditolak', 0, relativeMysqlDatetime(-50)],
  ];

  const papers = [];
  for (const p of rawPapers) {
    const [id, registration_id, title, abstract, keywords, origName, authorName, status, is_locked, uploaded_at] = p;
    const storedName = `seed-paper-${id}.pdf`;
    await fs.writeFile(path.join(env.uploadsDir, 'papers', storedName), makeMinimalPdf(title, authorName));
    papers.push([id, registration_id, title, abstract, keywords, `papers/${storedName}`, origName, status, is_locked, uploaded_at]);
  }

  const certificates = [
    [1, 5, 'SERT/2026/001', relativeMysqlDatetime(-25)],
    [2, 6, 'SERT/2026/002', relativeMysqlDatetime(-55)],
    [3, 18, 'SERT/2026/003', relativeMysqlDatetime(-40)],
    [4, 19, 'SERT/2026/004', relativeMysqlDatetime(-25)],
    [5, 20, 'SERT/2026/005', relativeMysqlDatetime(-70)],
  ];

  const certificateTemplates = [
    [1, null, null, 'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI', 'FAKULTAS SAINS DAN TEKNOLOGI', 'Prof. Dr. H. Ahmad Zulkarnain, M.Si.', 'Dekan Fakultas Sains dan Teknologi', 'Malang', relativeDate(0)],
  ];

  const reviews = [
    [1, 3, 9, 5, 'Materi IoT dan demo telemetri sensornya sangat aplikatif untuk tugas akhir mahasiswa Informatika. Panitia juga sangat sigap.', relativeMysqlDatetime(-26)],
    [2, 16, 9, 5, 'Ruang auditorium nyaman, audio jernih, dan sesi diskusi panel berjalan tepat waktu sesuai rundown.', relativeMysqlDatetime(-25)],
    [3, 4, 9, 4, 'Narasumber sangat kompeten. Akan lebih baik jika slide materi dibagikan sebelum sesi dimulai.', relativeMysqlDatetime(-24)],
    [4, 15, 10, 5, 'Konferensi material energi terbarukan dengan kualitas pembicara sangat baik dan proses tanya jawab yang konstruktif.', relativeMysqlDatetime(-43)],
    [5, 18, 10, 4, 'Sesi paralel berjalan tertib dan prosiding tersusun rapi.', relativeMysqlDatetime(-42)],
    [6, 3, 11, 5, 'Workshop React & UI/UX sangat membantu kami memahami komponen reusable dan standar aksesibilitas.', relativeMysqlDatetime(-58)],
    [7, 17, 12, 5, 'Studi kasus forensik digitalnya membuka wawasan baru tentang ketahanan siber.', relativeMysqlDatetime(-73)],
  ];

  const notifications = [
    [1, 3, 'Pengingat H-1 Kegiatan', 'Kegiatan "Seminar Nasional Kecerdasan Buatan & Etika Riset Akademik" akan dimulai besok pukul 08:30 WIB di Auditorium Utama Lt. 4 FST.', 0, relativeMysqlDatetime(0, '07:00:00')],
    [2, 3, 'Pembayaran Ditolak — Perlu Unggah Ulang', 'Pendaftaran Anda pada "Konferensi Nasional Sains Data & Komputasi Matematika" ditolak: Nominal transfer belum sesuai biaya konferensi (Rp 175.000). Silakan unggah ulang bukti bayar.', 0, relativeMysqlDatetime(-2, '14:20:00')],
    [3, 3, 'Pendaftaran Diterima & E-Ticket Terbit', 'Pembayaran Anda untuk "International Conference on Applied Science & Computing (ICASC 2026)" telah diverifikasi. E-Ticket sudah dapat dicetak dan menu Upload Makalah kini tersedia.', 1, relativeMysqlDatetime(-10, '10:15:00')],
    [4, 3, 'Sertifikat Tersedia', 'Sertifikat nomor SERT/2026/001 untuk "Seminar Nasional Transformasi Digital & Internet of Things (IoT)" telah diterbitkan dan siap diunduh.', 1, relativeMysqlDatetime(-25, '16:00:00')],
    [5, 1, '5 Pendaftaran Menunggu Verifikasi', 'Terdapat pendaftar baru pada Workshop Full-Stack Cloud Native dan ICASC 2026 yang memerlukan verifikasi bukti pembayaran.', 0, relativeMysqlDatetime(0, '08:00:00')],
    [6, 1, 'Makalah Baru Masuk (ICASC 2026)', 'Peserta Ahmad Fauzan Pratama telah mengunggah makalah berjudul "Optimasi Klasifikasi Citra Penyakit Daun Padi".', 0, relativeMysqlDatetime(-4, '11:30:00')],
  ];

  const conn = await pool.getConnection();
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    const tables = [
      'notifications',
      'reviews',
      'certificate_templates',
      'certificates',
      'papers',
      'registrations',
      'schedules',
      'event_speakers',
      'speakers',
      'events',
      'categories',
      'users',
    ];
    for (const t of tables) {
      await conn.query(`TRUNCATE TABLE ${t}`);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    await conn.query(
      'INSERT INTO users (id, name, nim_nip, email, phone, institution, password_hash, role, is_active, created_at) VALUES ?',
      [users]
    );
    await conn.query('INSERT INTO categories (id, name_id, name_en) VALUES ?', [categories]);
    await conn.query(
      'INSERT INTO speakers (id, name, photo, institution, position, bio) VALUES ?',
      [speakers]
    );
    await conn.query(
      'INSERT INTO events (id, title, theme, description, category_id, event_date, start_time, end_time, location, is_online, meeting_url, fee, quota, poster, status, created_at) VALUES ?',
      [events]
    );
    await conn.query(
      'INSERT INTO event_speakers (id, event_id, speaker_id, role) VALUES ?',
      [eventSpeakers]
    );
    await conn.query(
      'INSERT INTO schedules (id, event_id, start_time, end_time, session_title, speaker_id, moderator_id, sort_order) VALUES ?',
      [schedules]
    );
    await conn.query(
      'INSERT INTO registrations (id, user_id, event_id, status, payment_proof, payment_status, reject_reason, attendance, registered_at) VALUES ?',
      [registrations]
    );
    await conn.query(
      'INSERT INTO papers (id, registration_id, title, abstract, keywords, file_path, file_name, status, is_locked, uploaded_at) VALUES ?',
      [papers]
    );
    await conn.query(
      'INSERT INTO certificates (id, registration_id, certificate_number, issued_at) VALUES ?',
      [certificates]
    );
    await conn.query(
      'INSERT INTO certificate_templates (id, event_id, event_name_text, institution_header, faculty_name, signer_name, signer_position, city, issue_date) VALUES ?',
      [certificateTemplates]
    );
    await conn.query(
      'INSERT INTO reviews (id, user_id, event_id, rating, comment, created_at) VALUES ?',
      [reviews]
    );
    await conn.query(
      'INSERT INTO notifications (id, user_id, title, message, is_read, created_at) VALUES ?',
      [notifications]
    );

    console.log('Seed completed successfully:');
    console.log(`- Users: ${users.length} (2 admin, 20 peserta)`);
    console.log(`- Categories: ${categories.length}`);
    console.log(`- Speakers: ${speakers.length}`);
    console.log(`- Events: ${events.length} (12 published + 1 draft)`);
    console.log(`- Registrations: ${registrations.length}`);
    console.log(`- Papers: ${papers.length}`);
    console.log(`- Certificates: ${certificates.length}`);
    console.log(`- Reviews: ${reviews.length}`);
    console.log(`- Notifications: ${notifications.length}`);
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
