-- CivicTrack Normalized MySQL 8.0 Schema (V1)

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_phone UNIQUE (phone),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE districts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_districts_name UNIQUE (name),
    CONSTRAINT uk_districts_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE towns (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    district_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    town_type VARCHAR(30) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_towns_district FOREIGN KEY (district_id) REFERENCES districts(id),
    CONSTRAINT uk_towns_district_name UNIQUE (district_id, name),
    INDEX idx_towns_district (district_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE wards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    town_id BIGINT NOT NULL,
    ward_number INT NOT NULL,
    ward_name VARCHAR(120) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_wards_town FOREIGN KEY (town_id) REFERENCES towns(id),
    CONSTRAINT uk_wards_town_number UNIQUE (town_id, ward_number),
    INDEX idx_wards_town (town_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    code VARCHAR(20) NOT NULL,
    description VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_departments_name UNIQUE (name),
    CONSTRAINT uk_departments_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    code VARCHAR(30) NOT NULL,
    default_sla_hours INT NOT NULL DEFAULT 72,
    description VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_categories_department FOREIGN KEY (department_id) REFERENCES departments(id),
    CONSTRAINT uk_categories_name UNIQUE (name),
    CONSTRAINT uk_categories_code UNIQUE (code),
    INDEX idx_categories_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE officers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    district_id BIGINT NOT NULL,
    employee_code VARCHAR(40) NOT NULL,
    designation VARCHAR(120) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_officers_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_officers_department FOREIGN KEY (department_id) REFERENCES departments(id),
    CONSTRAINT fk_officers_district FOREIGN KEY (district_id) REFERENCES districts(id),
    CONSTRAINT uk_officers_user UNIQUE (user_id),
    CONSTRAINT uk_officers_emp_code UNIQUE (employee_code),
    INDEX idx_officers_dept_dist (department_id, district_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_number VARCHAR(32) NOT NULL,
    citizen_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    district_id BIGINT NOT NULL,
    town_id BIGINT NOT NULL,
    ward_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    address_landmark VARCHAR(255),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    status VARCHAR(30) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    support_count INT NOT NULL DEFAULT 0,
    ai_suggested_category_id BIGINT,
    ai_suggested_priority VARCHAR(20),
    ai_pothole_detected BOOLEAN,
    ai_pothole_confidence DECIMAL(5, 4),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    resolved_at DATETIME(6),
    closed_at DATETIME(6),
    CONSTRAINT fk_complaints_citizen FOREIGN KEY (citizen_id) REFERENCES users(id),
    CONSTRAINT fk_complaints_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_complaints_department FOREIGN KEY (department_id) REFERENCES departments(id),
    CONSTRAINT fk_complaints_district FOREIGN KEY (district_id) REFERENCES districts(id),
    CONSTRAINT fk_complaints_town FOREIGN KEY (town_id) REFERENCES towns(id),
    CONSTRAINT fk_complaints_ward FOREIGN KEY (ward_id) REFERENCES wards(id),
    CONSTRAINT fk_complaints_ai_cat FOREIGN KEY (ai_suggested_category_id) REFERENCES categories(id),
    CONSTRAINT uk_complaints_number UNIQUE (complaint_number),
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_priority (priority),
    INDEX idx_complaints_location (district_id, town_id, ward_id),
    INDEX idx_complaints_citizen (citizen_id),
    INDEX idx_complaints_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_media (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL,
    media_stage VARCHAR(20) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_media_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT fk_media_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_media_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    officer_id BIGINT NOT NULL,
    assigned_by BIGINT NOT NULL,
    assigned_at DATETIME(6) NOT NULL,
    due_at DATETIME(6),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    notes VARCHAR(500),
    CONSTRAINT fk_assign_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT fk_assign_officer FOREIGN KEY (officer_id) REFERENCES officers(id),
    CONSTRAINT fk_assign_admin FOREIGN KEY (assigned_by) REFERENCES users(id),
    INDEX idx_assign_officer_active (officer_id, active),
    INDEX idx_assign_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    changed_by BIGINT NOT NULL,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    remarks TEXT,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users(id),
    INDEX idx_history_complaint (complaint_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    citizen_id BIGINT NOT NULL,
    rating INT NOT NULL,
    comments TEXT,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_feedback_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT fk_feedback_citizen FOREIGN KEY (citizen_id) REFERENCES users(id),
    CONSTRAINT uk_feedback_complaint UNIQUE (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_supports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_supports_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT fk_supports_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uk_supports_complaint_user UNIQUE (complaint_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
