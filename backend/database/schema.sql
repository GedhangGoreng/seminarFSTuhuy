-- Schema Database: Seminar and Conference Management System (SIMPOSIUM FST)
CREATE DATABASE IF NOT EXISTS seminar_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE seminar_db;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS certificate_templates;
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS papers;
DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS event_speakers;
DROP TABLE IF EXISTS speakers;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  nim_nip VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'peserta') NOT NULL DEFAULT 'peserta',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_id VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Events
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  theme VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category_id INT NOT NULL,
  event_date DATE NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  location VARCHAR(255) NOT NULL,
  is_online TINYINT(1) NOT NULL DEFAULT 0,
  meeting_url VARCHAR(255) NULL,
  fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  quota INT NOT NULL DEFAULT 100,
  poster VARCHAR(255) NULL,
  status ENUM('draft', 'published', 'closed') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_events_category (category_id),
  INDEX idx_events_status_date (status, event_date),
  CONSTRAINT fk_events_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Speakers
CREATE TABLE speakers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  photo VARCHAR(255) NULL,
  institution VARCHAR(180) NOT NULL,
  position VARCHAR(180) NOT NULL,
  bio TEXT NOT NULL,
  INDEX idx_speakers_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Event Speakers (Many-to-Many with role)
CREATE TABLE event_speakers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  speaker_id INT NOT NULL,
  role ENUM('narasumber', 'moderator', 'panitia') NOT NULL DEFAULT 'narasumber',
  UNIQUE KEY uq_event_speaker_role (event_id, speaker_id, role),
  INDEX idx_es_speaker (speaker_id),
  CONSTRAINT fk_es_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_es_speaker
    FOREIGN KEY (speaker_id) REFERENCES speakers(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Schedules (Rundown)
CREATE TABLE schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  session_title VARCHAR(255) NOT NULL,
  speaker_id INT NULL,
  moderator_id INT NULL,
  sort_order INT NOT NULL DEFAULT 1,
  INDEX idx_schedules_event_order (event_id, sort_order),
  CONSTRAINT fk_schedules_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_schedules_speaker
    FOREIGN KEY (speaker_id) REFERENCES speakers(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_schedules_moderator
    FOREIGN KEY (moderator_id) REFERENCES speakers(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Registrations
CREATE TABLE registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  status ENUM('menunggu', 'diterima', 'ditolak') NOT NULL DEFAULT 'menunggu',
  payment_proof VARCHAR(255) NULL,
  payment_status ENUM('belum', 'menunggu', 'valid', 'ditolak') NOT NULL DEFAULT 'belum',
  reject_reason TEXT NULL,
  attendance ENUM('belum', 'hadir', 'tidak_hadir') NOT NULL DEFAULT 'belum',
  registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reg_user_event (user_id, event_id),
  INDEX idx_reg_event_status (event_id, status),
  INDEX idx_reg_attendance (attendance),
  CONSTRAINT fk_reg_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reg_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Papers (Conference Submissions)
CREATE TABLE papers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  registration_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  abstract TEXT NOT NULL,
  keywords VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  status ENUM('diterima', 'revisi', 'ditolak', 'menunggu') NOT NULL DEFAULT 'menunggu',
  is_locked TINYINT(1) NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_papers_registration (registration_id),
  INDEX idx_papers_status (status),
  CONSTRAINT fk_papers_registration
    FOREIGN KEY (registration_id) REFERENCES registrations(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Certificates
CREATE TABLE certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  registration_id INT NOT NULL,
  certificate_number VARCHAR(50) NOT NULL,
  issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cert_registration (registration_id),
  UNIQUE KEY uq_cert_number (certificate_number),
  CONSTRAINT fk_cert_registration
    FOREIGN KEY (registration_id) REFERENCES registrations(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Certificate Templates (NULL event_id = default global template; non-null = per-event override)
CREATE TABLE certificate_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NULL,
  event_name_text VARCHAR(255) NULL,
  institution_header VARCHAR(255) NOT NULL DEFAULT 'KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI',
  faculty_name VARCHAR(255) NOT NULL DEFAULT 'FAKULTAS SAINS DAN TEKNOLOGI',
  signer_name VARCHAR(180) NOT NULL,
  signer_position VARCHAR(180) NOT NULL,
  city VARCHAR(100) NOT NULL DEFAULT 'Malang',
  issue_date DATE NULL,
  UNIQUE KEY uq_cert_tpl_event (event_id),
  CONSTRAINT fk_cert_tpl_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Reviews
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review_user_event (user_id, event_id),
  INDEX idx_reviews_event (event_id),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Notifications
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_user_read (user_id, is_read),
  CONSTRAINT fk_notif_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
