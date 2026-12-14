# Entity Relationship Diagram (ERD) — `seminar_db`

Diagram relasi antar 12 tabel pada database MySQL **SIMPOSIUM FST**:

```mermaid
erDiagram
    users {
        int id PK
        varchar name
        varchar nim_nip
        varchar email UK
        varchar phone
        varchar institution
        varchar password_hash
        enum role
        tinyint is_active
        timestamp created_at
    }

    categories {
        int id PK
        varchar name_id
        varchar name_en
    }

    events {
        int id PK
        varchar title
        varchar theme
        text description
        int category_id FK
        date event_date
        varchar start_time
        varchar end_time
        varchar location
        tinyint is_online
        varchar meeting_url
        decimal fee
        int quota
        varchar poster
        enum status
        timestamp created_at
    }

    speakers {
        int id PK
        varchar name
        varchar photo
        varchar institution
        varchar position
        text bio
    }

    event_speakers {
        int id PK
        int event_id FK
        int speaker_id FK
        enum role
    }

    schedules {
        int id PK
        int event_id FK
        varchar start_time
        varchar end_time
        varchar session_title
        int speaker_id FK
        int moderator_id FK
        int sort_order
    }

    registrations {
        int id PK
        int user_id FK
        int event_id FK
        enum status
        varchar payment_proof
        enum payment_status
        text reject_reason
        enum attendance
        timestamp registered_at
    }

    papers {
        int id PK
        int registration_id FK
        varchar title
        text abstract
        varchar keywords
        varchar file_path
        varchar file_name
        enum status
        tinyint is_locked
        timestamp uploaded_at
    }

    certificates {
        int id PK
        int registration_id FK
        varchar certificate_number UK
        timestamp issued_at
    }

    certificate_templates {
        int id PK
        int event_id FK
        varchar event_name_text
        varchar institution_header
        varchar faculty_name
        varchar signer_name
        varchar signer_position
        varchar city
        date issue_date
    }

    reviews {
        int id PK
        int user_id FK
        int event_id FK
        tinyint rating
        text comment
        timestamp created_at
    }

    notifications {
        int id PK
        int user_id FK
        varchar title
        text message
        tinyint is_read
        timestamp created_at
    }

    categories ||--o{ events : "has"
    events ||--o{ event_speakers : "assigns"
    speakers ||--o{ event_speakers : "participates"
    events ||--o{ schedules : "contains"
    speakers ||--o{ schedules : "speaks_or_moderates"
    users ||--o{ registrations : "registers"
    events ||--o{ registrations : "receives"
    registrations ||--o| papers : "submits"
    registrations ||--o| certificates : "earns"
    events ||--o| certificate_templates : "overrides"
    users ||--o{ reviews : "writes"
    events ||--o{ reviews : "receives"
    users ||--o{ notifications : "receives"
```
