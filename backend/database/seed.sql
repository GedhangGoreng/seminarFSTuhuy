-- ============================================================================
-- Alternatif Seed SQL untuk impor manual via phpMyAdmin / MySQL CLI.
-- CATATAN PENTING:
-- 1) File ini menggunakan hash bcrypt standar untuk kata sandi demo:
--    - admin@fst.ac.id   / admin123   ($2b$10$...)
--    - panitia@fst.ac.id / panitia123 ($2b$10$...)
--    - peserta@fst.ac.id / peserta123 ($2b$10$...)
--    (Nilai hash di bawah adalah placeholder statis untuk referensi SQL;
--     untuk hash bcrypt yang dijamin valid di mesin lokal Anda sekaligus
--     menghasilkan file sample di backend/uploads/, sangat disarankan
--     menjalankan: npm run seed)
-- 2) Kolom file menyimpan path/nama file (bukan base64).
-- ============================================================================

USE seminar_db;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE notifications;
TRUNCATE TABLE reviews;
TRUNCATE TABLE certificate_templates;
TRUNCATE TABLE certificates;
TRUNCATE TABLE papers;
TRUNCATE TABLE registrations;
TRUNCATE TABLE schedules;
TRUNCATE TABLE event_speakers;
TRUNCATE TABLE speakers;
TRUNCATE TABLE events;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;

SET FOREIGN_KEY_CHECKS = 1;

-- Password hash di bawah hanya placeholder SQL. Jalankan `npm run seed` untuk bcrypt asli.
INSERT INTO users (id, name, nim_nip, email, phone, institution, password_hash, role, is_active, created_at) VALUES
(1, 'Dr. Hendra Kusuma, M.Kom.', '197804122005011002', 'admin@fst.ac.id', '081234560001', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_ADMIN123_RUN_NPM_RUN_SEED', 'admin', 1, NOW()),
(2, 'Rina Rahmawati, S.Kom., M.T.', '198609202014042001', 'panitia@fst.ac.id', '081234560002', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PANITIA123_RUN_NPM_RUN_SEED', 'admin', 1, NOW()),
(3, 'Ahmad Fauzan Pratama', '220605110045', 'peserta@fst.ac.id', '081298765432', 'Universitas Islam Negeri — FST', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(4, 'Siti Nurhaliza Putri', '220605110046', 'siti.nurhaliza@student.fst.ac.id', '081345678901', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(5, 'Budi Santoso, S.Si., M.Sc.', '199103152019031004', 'budi.santoso@lipi.go.id', '081567890123', 'BRIN Pusat Riset Informatika', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(6, 'Dewi Lestari Anggraini', '210602110018', 'dewi.lestari@student.fst.ac.id', '082134567890', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(7, 'Rizky Ramadhan Wijaya', '220605110072', 'rizky.ramadhan@its.ac.id', '085234567891', 'Institut Teknologi Sepuluh Nopember', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(8, 'Nadia Permata Sari', '230603110011', 'nadia.permata@ub.ac.id', '085678901234', 'Universitas Brawijaya', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(9, 'Fajar Nugroho, M.Kom.', '199407102022031003', 'fajar.nugroho@ugm.ac.id', '081789012345', 'Universitas Gadjah Mada', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(10, 'Putri Amelia Kartika', '220604110033', 'putri.amelia@student.fst.ac.id', '081890123456', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(11, 'Dimas Arya Mahendra', '210605110089', 'dimas.arya@itb.ac.id', '081901234567', 'Institut Teknologi Bandung', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(12, 'Aulia Azzahra Hakim', '220601110024', 'aulia.azzahra@student.fst.ac.id', '082212345678', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(13, 'Muhammad Iqbal Syahputra', '230605110051', 'iqbal.syahputra@ui.ac.id', '082323456789', 'Universitas Indonesia', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(14, 'Laila Fitria Rahma', '220606110015', 'laila.fitria@student.fst.ac.id', '085334567890', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(15, 'Bagus Setiawan, S.T., M.T.', '198911052018011007', 'bagus.setiawan@undip.ac.id', '085745678901', 'Universitas Diponegoro', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(16, 'Clarissa Evelyna Tan', '210605110102', 'clarissa.tan@binus.ac.id', '087856789012', 'Universitas Bina Nusantara', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(17, 'Hafiz Abdurrahman', '220602110064', 'hafiz.abdurrahman@student.fst.ac.id', '089567890123', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(18, 'Indah Puspita Dewi, M.Si.', '199208172020122005', 'indah.puspita@unair.ac.id', '081178901234', 'Universitas Airlangga', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(19, 'Reza Pahlevi Lubis', '230605110099', 'reza.pahlevi@usu.ac.id', '081289012345', 'Universitas Sumatera Utara', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(20, 'Tania Mariska Putri', '220603110040', 'tania.mariska@student.fst.ac.id', '081390123456', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(21, 'Yusuf Maulana Ibrahim', '210605110037', 'yusuf.maulana@unpad.ac.id', '085201234567', 'Universitas Padjadjaran', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 1, NOW()),
(22, 'Zahra Khairunnisa', '230601110008', 'zahra.khairunnisa@student.fst.ac.id', '087712345678', 'Fakultas Sains dan Teknologi', '$2b$10$PLACEHOLDER_HASH_PESERTA123_RUN_NPM_RUN_SEED', 'peserta', 0, NOW());

INSERT INTO categories (id, name_id, name_en) VALUES
(1, 'Seminar Nasional', 'National Seminar'),
(2, 'Seminar Internasional', 'International Seminar'),
(3, 'Workshop', 'Workshop'),
(4, 'Webinar', 'Webinar'),
(5, 'Konferensi', 'Conference');

INSERT INTO speakers (id, name, photo, institution, position, bio) VALUES
(1, 'Prof. Dr. Ir. Bambang Riyanto, M.Sc.', '/uploads/speakers/seed-speaker-1.svg', 'Institut Teknologi Bandung', 'Guru Besar Kecerdasan Buatan & Sistem Cerdas', 'Peneliti senior di bidang machine learning terapan, visi komputer, dan transformasi digital industri 4.0.'),
(2, 'Dr. Ratna Sari Dewi, S.Si., M.Kom.', '/uploads/speakers/seed-speaker-2.svg', 'Fakultas Sains dan Teknologi', 'Ketua Program Studi Teknik Informatika', 'Pakar rekayasa perangkat lunak berbasis cloud, arsitektur microservices, dan keamanan siber perguruan tinggi.'),
(3, 'Dr. Eng. Arif Wibowo, M.T.', '/uploads/speakers/seed-speaker-3.svg', 'BRIN — Pusat Riset Energi & Material', 'Peneliti Ahli Utama Fisika Material', 'Memimpin proyek riset nasional pengembangan material semikonduktor ramah lingkungan dan sel surya generasi baru.'),
(4, 'Prof. Kenji Takahashi, Ph.D.', '/uploads/speakers/seed-speaker-4.svg', 'Kyushu Institute of Technology', 'Professor of Applied Data Science', 'Visiting professor dan peneliti internasional dalam bidang big data analytics untuk mitigasi bencana dan smart agriculture.'),
(5, 'Dr. Maya Puspitasari, M.Si.', '/uploads/speakers/seed-speaker-5.svg', 'Universitas Gadjah Mada', 'Lektor Kepala Bioteknologi Lingkungan', 'Fokus penelitian pada bioremediasi limbah industri dan pemanfaatan mikroalga sebagai bioenergi berkelanjutan.'),
(6, 'Ir. Aditya Pratama, M.Sc.', '/uploads/speakers/seed-speaker-6.svg', 'PT Teknologi Nusantara Digital', 'Principal Cloud & DevSecOps Architect', 'Praktisi industri teknologi dengan 12 tahun pengalaman infrastruktur skala nasional, Kubernetes, dan CI/CD.'),
(7, 'Dr. Nurul Hidayah, M.Stat.', '/uploads/speakers/seed-speaker-7.svg', 'Fakultas Sains dan Teknologi', 'Dosen & Koordinator Riset Sains Data', 'Aktif mengajar statistika komputasional, pemodelan prediktif, serta analisis spasial untuk kebijakan publik.'),
(8, 'Dr. Farhan Hakim, M.Kom.', '/uploads/speakers/seed-speaker-8.svg', 'Universitas Indonesia', 'Kepala Lab Keamanan Informasi & Kriptografi', 'Konsultan keamanan siber dengan spesialisasi Zero Trust Architecture dan forensik digital.');

INSERT INTO events (id, title, theme, description, category_id, event_date, start_time, end_time, location, is_online, meeting_url, fee, quota, poster, status, created_at) VALUES
(1, 'Seminar Nasional Kecerdasan Buatan & Etika Riset Akademik', 'Akselerasi Inovasi AI yang Bertanggung Jawab di Perguruan Tinggi', 'Seminar nasional tahunan FST yang mengupas Generative AI dan kebijakan integritas akademik.', 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:30', '15:30', 'Auditorium Utama Lt. 4, Gedung Fakultas Sains & Teknologi', 0, '', 75000.00, 250, '/uploads/posters/seed-poster-1.svg', 'published', NOW()),
(2, 'International Conference on Applied Science & Computing (ICASC 2026)', 'Sustainable Computing, Green Energy, and Smart Systems', 'Konferensi ilmiah tahunan bertaraf internasional bagi dosen, peneliti, dan mahasiswa.', 5, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '08:00', '17:00', 'Hybrid — Aula Rektorat & Zoom Conference Room', 1, 'https://zoom.fst.ac.id/j/icasc-2026', 250000.00, 300, '/uploads/posters/seed-poster-2.svg', 'published', NOW()),
(3, 'Workshop Full-Stack Cloud Native & Containerization dengan Docker', 'Hands-on Deployment Aplikasi Modern untuk Mahasiswa FST', 'Pelatihan intensif satu hari bersama praktisi industri membahas containerization dan CI/CD.', 3, DATE_ADD(CURDATE(), INTERVAL 7 DAY), '09:00', '16:00', 'Lab Rekayasa Perangkat Lunak Lt. 2, Gedung FST', 0, '', 100000.00, 60, '/uploads/posters/seed-poster-3.svg', 'published', NOW()),
(4, 'Webinar Nasional Keamanan Siber & Zero Trust di Kampus Digital', 'Melindungi Data Akademik dari Ancaman Phishing dan Ransomware', 'Webinar interaktif gratis bagi civitas akademika dan umum mengenai arsitektur Zero Trust.', 4, DATE_ADD(CURDATE(), INTERVAL 4 DAY), '13:00', '15:30', 'Online via Zoom Webinar FST', 1, 'https://zoom.fst.ac.id/j/webinar-cyber-fst', 0.00, 500, '/uploads/posters/seed-poster-4.svg', 'published', NOW()),
(5, 'Konferensi Nasional Sains Data & Komputasi Matematika (KNSDKM)', 'Big Data Analytics untuk Pembangunan Berkelanjutan', 'Forum ilmiah nasional untuk memublikasikan hasil penelitian statistika terapan dan sains data.', 5, DATE_ADD(CURDATE(), INTERVAL 22 DAY), '08:30', '16:30', 'Gedung Pascasarjana FST — Ruang Sidang Utama', 0, '', 175000.00, 180, '/uploads/posters/seed-poster-5.svg', 'published', NOW()),
(6, 'International Seminar on Green Biotechnology & Bioenergy', 'Bridging Molecular Biology and Renewable Bio-Industry', 'Seminar internasional yang mempertemukan peneliti bioteknologi dari Indonesia dan Jepang.', 2, DATE_ADD(CURDATE(), INTERVAL 18 DAY), '09:00', '14:30', 'Online via Microsoft Teams & YouTube Live FST', 1, 'https://teams.fst.ac.id/l/bioenergy-2026', 0.00, 400, '/uploads/posters/seed-poster-6.svg', 'published', NOW()),
(7, 'Workshop Penulisan Artikel Ilmiah Bereputasi Scopus & IEEE', 'Strategi Tembus Jurnal Q1 dan Pengelolaan Referensi Ilmiah', 'Pendampingan teknis penulisan manuskrip dan simulasi respon terhadap komentar reviewer.', 3, DATE_ADD(CURDATE(), INTERVAL 28 DAY), '09:00', '15:00', 'Ruang Seminar Barat Lt. 3, FST', 0, '', 125000.00, 80, '/uploads/posters/seed-poster-7.svg', 'published', NOW()),
(8, 'Webinar Karir Data Analyst & Machine Learning Engineer 2027', 'Membangun Portofolio Proyek Sains Data dari Bangku Kuliah', 'Sesi berbagi pengalaman alumni dan praktisi data science mengenai peta jalan kompetensi.', 4, DATE_ADD(CURDATE(), INTERVAL 35 DAY), '19:00', '21:00', 'Online via Zoom Meeting', 1, 'https://zoom.fst.ac.id/j/career-data-2027', 0.00, 350, '/uploads/posters/seed-poster-8.svg', 'published', NOW()),
(9, 'Seminar Nasional Transformasi Digital & Internet of Things (IoT)', 'Implementasi Smart Campus dan Sensor Lingkungan Real-Time', 'Seminar nasional membahas jaringan sensor nirkabel, edge computing, dan dashboard telemetri.', 1, DATE_SUB(CURDATE(), INTERVAL 28 DAY), '08:30', '15:00', 'Auditorium Utama FST', 0, '', 50000.00, 200, '/uploads/posters/seed-poster-9.svg', 'published', NOW()),
(10, 'Symposium & Conference on Renewable Materials & Physics (SCRMP)', 'Advanced Nanomaterials for Clean Energy Applications', 'Konferensi ilmiah bidang fisika terapan dan kimia material.', 5, DATE_SUB(CURDATE(), INTERVAL 45 DAY), '08:00', '16:30', 'Hybrid — Aula FST & Zoom', 1, 'https://zoom.fst.ac.id/j/scrmp-2026', 200000.00, 150, '/uploads/posters/seed-poster-10.svg', 'published', NOW()),
(11, 'Workshop UI/UX Design & Frontend Architecture dengan React', 'Mendesain Sistem Informasi Akademik yang Aksesibel dan Responsif', 'Pelatihan praktik langsung merancang sistem desain dan manajemen state aplikasi web modern.', 3, DATE_SUB(CURDATE(), INTERVAL 60 DAY), '09:00', '16:00', 'Lab Komputasi Terpadu Lt. 3, FST', 0, '', 0.00, 50, '/uploads/posters/seed-poster-11.svg', 'published', NOW()),
(12, 'International Seminar on Digital Forensics & Cyber Resilience', 'Global Collaboration Against Emerging Cyber Threats', 'Forum internasional membahas investigasi forensik digital dan ketahanan infrastruktur kritis.', 2, DATE_SUB(CURDATE(), INTERVAL 75 DAY), '09:00', '14:00', 'Online via Zoom International', 1, 'https://zoom.fst.ac.id/j/cyber-resilience', 150000.00, 300, '/uploads/posters/seed-poster-12.svg', 'published', NOW()),
(13, 'Symposium Riset Energi Terbarukan FST (Draf Panitia)', 'Kolaborasi Riset Transisi Energi Bersih Nasional', 'Draf agenda simposium riset energi terbarukan yang sedang dalam tahap penyusunan.', 1, DATE_ADD(CURDATE(), INTERVAL 50 DAY), '09:00', '16:00', 'Auditorium Utama FST', 0, '', 50000.00, 120, '/uploads/posters/seed-poster-13.svg', 'draft', NOW());

INSERT INTO event_speakers (id, event_id, speaker_id, role) VALUES
(1, 1, 1, 'narasumber'), (2, 1, 2, 'narasumber'), (3, 1, 7, 'moderator'), (4, 1, 6, 'panitia'),
(5, 2, 4, 'narasumber'), (6, 2, 1, 'narasumber'), (7, 2, 3, 'narasumber'), (8, 2, 2, 'moderator'),
(9, 3, 6, 'narasumber'), (10, 3, 2, 'moderator'),
(11, 4, 8, 'narasumber'), (12, 4, 7, 'moderator'),
(13, 5, 7, 'narasumber'), (14, 5, 4, 'narasumber'), (15, 5, 2, 'panitia'),
(16, 6, 5, 'narasumber'), (17, 6, 3, 'moderator'),
(18, 7, 1, 'narasumber'), (19, 7, 5, 'narasumber'),
(20, 8, 7, 'narasumber'), (21, 8, 6, 'moderator'),
(22, 9, 2, 'narasumber'), (23, 9, 6, 'narasumber'), (24, 9, 7, 'moderator'),
(25, 10, 3, 'narasumber'), (26, 10, 5, 'narasumber'),
(27, 11, 2, 'narasumber'), (28, 11, 6, 'moderator'),
(29, 12, 8, 'narasumber'), (30, 12, 4, 'narasumber');

INSERT INTO schedules (id, event_id, start_time, end_time, session_title, speaker_id, moderator_id, sort_order) VALUES
(1, 1, '08:30', '09:00', 'Registrasi Peserta & Pembukaan oleh Dekan FST', 2, 7, 1),
(2, 1, '09:00', '10:45', 'Keynote Speech: Peta Jalan Riset AI Nasional & Integritas Akademik', 1, 7, 2),
(3, 1, '11:00', '12:30', 'Pemanfaatan LLM dan Cloud Architecture untuk Riset Mahasiswa', 2, 7, 3),
(4, 1, '13:30', '15:30', 'Diskusi Panel & Tanya Jawab Etika Penulisan Ilmiah', 1, 7, 4),
(5, 2, '08:00', '09:00', 'Opening Ceremony & Welcoming Remarks', 2, 2, 1),
(6, 2, '09:00', '10:30', 'Keynote 1: Applied Data Science for Disaster Resilience', 4, 2, 2),
(7, 2, '10:45', '12:15', 'Keynote 2: Edge Intelligence and Green Energy Materials', 3, 2, 3),
(8, 2, '13:15', '17:00', 'Parallel Paper Presentation Sessions (Track A - C)', 1, 2, 4),
(9, 3, '09:00', '11:30', 'Dasar Kontainerisasi & Penulisan Dockerfile Efisien', 6, 2, 1),
(10, 3, '13:00', '16:00', 'Hands-on Docker Compose, Reverse Proxy, & CI/CD Pipeline', 6, 2, 2),
(11, 4, '13:00', '14:30', 'Arsitektur Zero Trust & Mitigasi Serangan Ransomware', 8, 7, 1),
(12, 4, '14:30', '15:30', 'Simulasi Audit Keamanan & Sesi Tanya Jawab', 8, 7, 2),
(13, 9, '08:30', '10:30', 'Arsitektur Smart Campus Berbasis IoT', 2, 7, 1),
(14, 9, '10:45', '12:30', 'Implementasi MQTT & Telemetri Sensor Real-Time', 6, 7, 2),
(15, 10, '08:30', '12:00', 'Plenary Lecture: Nanomaterials for Photovoltaic Cells', 3, 5, 1),
(16, 11, '09:00', '12:00', 'Component-Driven UI & Accessibility Standards', 2, 6, 1),
(17, 12, '09:00', '12:00', 'Incident Response & Memory Forensics', 8, 4, 1);

INSERT INTO registrations (id, user_id, event_id, status, payment_proof, payment_status, reject_reason, attendance, registered_at) VALUES
(1, 3, 1, 'diterima', '/uploads/payments/seed-payment-1.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 14 DAY)),
(2, 3, 2, 'diterima', '/uploads/payments/seed-payment-2.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(3, 3, 3, 'menunggu', '/uploads/payments/seed-payment-3.svg', 'menunggu', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 3, 5, 'ditolak', '/uploads/payments/seed-payment-4.svg', 'ditolak', 'Nominal transfer belum sesuai biaya konferensi (Rp 175.000) dan foto bukti buram.', 'belum', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 3, 9, 'diterima', '/uploads/payments/seed-payment-5.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 40 DAY)),
(6, 3, 11, 'diterima', NULL, 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 70 DAY)),
(7, 4, 1, 'diterima', '/uploads/payments/seed-payment-7.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(8, 5, 2, 'diterima', '/uploads/payments/seed-payment-8.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(9, 6, 4, 'diterima', NULL, 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(10, 7, 2, 'diterima', '/uploads/payments/seed-payment-10.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(11, 8, 1, 'menunggu', '/uploads/payments/seed-payment-11.svg', 'menunggu', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(12, 9, 5, 'diterima', '/uploads/payments/seed-payment-12.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(13, 10, 3, 'menunggu', '/uploads/payments/seed-payment-13.svg', 'menunggu', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(14, 11, 2, 'menunggu', '/uploads/payments/seed-payment-14.svg', 'menunggu', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(15, 12, 6, 'diterima', NULL, 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(16, 13, 1, 'diterima', '/uploads/payments/seed-payment-16.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 11 DAY)),
(17, 14, 7, 'menunggu', '/uploads/payments/seed-payment-17.svg', 'menunggu', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(18, 15, 10, 'diterima', '/uploads/payments/seed-payment-18.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 60 DAY)),
(19, 16, 9, 'diterima', '/uploads/payments/seed-payment-19.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 38 DAY)),
(20, 17, 12, 'diterima', '/uploads/payments/seed-payment-20.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 85 DAY)),
(21, 18, 10, 'diterima', '/uploads/payments/seed-payment-21.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 58 DAY)),
(22, 19, 11, 'diterima', NULL, 'valid', NULL, 'tidak_hadir', DATE_SUB(NOW(), INTERVAL 68 DAY)),
(23, 20, 4, 'diterima', NULL, 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(24, 21, 8, 'diterima', NULL, 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(25, 4, 9, 'diterima', '/uploads/payments/seed-payment-25.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 39 DAY)),
(26, 5, 10, 'diterima', '/uploads/payments/seed-payment-26.svg', 'valid', NULL, 'hadir', DATE_SUB(NOW(), INTERVAL 55 DAY)),
(27, 7, 12, 'ditolak', '/uploads/payments/seed-payment-27.svg', 'ditolak', 'Bukti transfer duplikat dengan transaksi lain.', 'tidak_hadir', DATE_SUB(NOW(), INTERVAL 82 DAY)),
(28, 9, 1, 'diterima', '/uploads/payments/seed-payment-28.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 9 DAY)),
(29, 11, 3, 'diterima', '/uploads/payments/seed-payment-29.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(30, 15, 2, 'diterima', '/uploads/payments/seed-payment-30.svg', 'valid', NULL, 'belum', DATE_SUB(NOW(), INTERVAL 13 DAY));

INSERT INTO papers (id, registration_id, title, abstract, keywords, file_path, file_name, status, is_locked, uploaded_at) VALUES
(1, 2, 'Optimasi Klasifikasi Citra Penyakit Daun Padi Menggunakan Lightweight Vision Transformer', 'Penelitian ini mengusulkan arsitektur Vision Transformer ringan (MobileViT-FST) untuk deteksi dini penyakit daun padi pada perangkat edge dengan akurasi 96,4% dan latensi inferensi di bawah 38 ms.', 'Vision Transformer, Pertanian Cerdas, Edge Computing, Klasifikasi Citra', 'papers/seed-paper-1.pdf', 'makalah-icasc-fauzan-2026.pdf', 'menunggu', 0, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(2, 8, 'Federated Learning Architecture for Privacy-Preserving Hospital Telemetry', 'We present a decentralized federated averaging protocol for multi-clinic IoT health monitoring that guarantees differential privacy without degrading diagnostic recall.', 'Federated Learning, Differential Privacy, Medical IoT, Smart Healthcare', 'papers/seed-paper-2.pdf', 'federated-learning-telemetry-budi.pdf', 'diterima', 1, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(3, 10, 'Prediksi Beban Listrik Kampus Berbasis LSTM dengan Fitur Cuaca Lokal', 'Model jaringan saraf berulang Long Short-Term Memory diterapkan untuk meramalkan konsumsi listrik harian gedung perkuliahan menggunakan data historis 24 bulan dan variabel suhu mikro.', 'LSTM, Time Series, Efisiensi Energi, Smart Campus', 'papers/seed-paper-3.pdf', 'lstm-energy-forecast-rizky.pdf', 'revisi', 0, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(4, 12, 'Pemodelan Spasial Risiko Banjir Perkotaan Menggunakan XGBoost dan Data DEM', 'Studi komparatif algoritma gradient boosting untuk pemetaan kerawanan banjir di wilayah DAS perkotaan berbasis citra satelit resolusi menengah.', 'XGBoost, Analisis Spasial, Mitigasi Banjir, Sains Data', 'papers/seed-paper-4.pdf', 'spatial-xgboost-fajar.pdf', 'diterima', 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 18, 'Sintesis Nanopartikel TiO2 Terdoping Nitrogen untuk Fotokatalisis Limbah Pewarna', 'Karakterisasi morfologi dan aktivitas fotokatalitik TiO2-N di bawah sinar tampak guna mendegradasi zat warna metilen biru secara efisien.', 'Nanopartikel TiO2, Fotokatalisis, Material Terbarukan', 'papers/seed-paper-5.pdf', 'tio2-photocatalysis-bagus.pdf', 'ditolak', 0, DATE_SUB(NOW(), INTERVAL 50 DAY));

INSERT INTO certificates (id, registration_id, certificate_number, issued_at) VALUES
(1, 5, 'SERT/2026/001', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(2, 6, 'SERT/2026/002', DATE_SUB(NOW(), INTERVAL 55 DAY)),
(3, 18, 'SERT/2026/003', DATE_SUB(NOW(), INTERVAL 40 DAY)),
(4, 19, 'SERT/2026/004', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(5, 20, 'SERT/2026/005', DATE_SUB(NOW(), INTERVAL 70 DAY));

INSERT INTO certificate_templates (id, event_id, event_name_text, institution_header, faculty_name, signer_name, signer_position, city, issue_date) VALUES
(1, NULL, NULL, 'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI', 'FAKULTAS SAINS DAN TEKNOLOGI', 'Prof. Dr. H. Ahmad Zulkarnain, M.Si.', 'Dekan Fakultas Sains dan Teknologi', 'Malang', CURDATE());

INSERT INTO reviews (id, user_id, event_id, rating, comment, created_at) VALUES
(1, 3, 9, 5, 'Materi IoT dan demo telemetri sensornya sangat aplikatif untuk tugas akhir mahasiswa Informatika. Panitia juga sangat sigap.', DATE_SUB(NOW(), INTERVAL 26 DAY)),
(2, 16, 9, 5, 'Ruang auditorium nyaman, audio jernih, dan sesi diskusi panel berjalan tepat waktu sesuai rundown.', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(3, 4, 9, 4, 'Narasumber sangat kompeten. Akan lebih baik jika slide materi dibagikan sebelum sesi dimulai.', DATE_SUB(NOW(), INTERVAL 24 DAY)),
(4, 15, 10, 5, 'Konferensi material energi terbarukan dengan kualitas pembicara sangat baik dan proses tanya jawab yang konstruktif.', DATE_SUB(NOW(), INTERVAL 43 DAY)),
(5, 18, 10, 4, 'Sesi paralel berjalan tertib dan prosiding tersusun rapi.', DATE_SUB(NOW(), INTERVAL 42 DAY)),
(6, 3, 11, 5, 'Workshop React & UI/UX sangat membantu kami memahami komponen reusable dan standar aksesibilitas.', DATE_SUB(NOW(), INTERVAL 58 DAY)),
(7, 17, 12, 5, 'Studi kasus forensik digitalnya membuka wawasan baru tentang ketahanan siber.', DATE_SUB(NOW(), INTERVAL 73 DAY));

INSERT INTO notifications (id, user_id, title, message, is_read, created_at) VALUES
(1, 3, 'Pengingat H-1 Kegiatan', 'Kegiatan "Seminar Nasional Kecerdasan Buatan & Etika Riset Akademik" akan dimulai besok pukul 08:30 WIB di Auditorium Utama Lt. 4 FST.', 0, NOW()),
(2, 3, 'Pembayaran Ditolak — Perlu Unggah Ulang', 'Pendaftaran Anda pada "Konferensi Nasional Sains Data & Komputasi Matematika" ditolak: Nominal transfer belum sesuai biaya konferensi (Rp 175.000). Silakan unggah ulang bukti bayar.', 0, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 3, 'Pendaftaran Diterima & E-Ticket Terbit', 'Pembayaran Anda untuk "International Conference on Applied Science & Computing (ICASC 2026)" telah diverifikasi.', 1, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(4, 3, 'Sertifikat Tersedia', 'Sertifikat nomor SERT/2026/001 untuk "Seminar Nasional Transformasi Digital & Internet of Things (IoT)" telah diterbitkan.', 1, DATE_SUB(NOW(), INTERVAL 25 DAY)),
(5, 1, '5 Pendaftaran Menunggu Verifikasi', 'Terdapat pendaftar baru pada Workshop Full-Stack Cloud Native dan ICASC 2026 yang memerlukan verifikasi bukti pembayaran.', 0, NOW()),
(6, 1, 'Makalah Baru Masuk (ICASC 2026)', 'Peserta Ahmad Fauzan Pratama telah mengunggah makalah berjudul "Optimasi Klasifikasi Citra Penyakit Daun Padi".', 0, DATE_SUB(NOW(), INTERVAL 4 DAY));
