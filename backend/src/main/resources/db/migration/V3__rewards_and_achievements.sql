-- Citizen Rewards, Achievements & Configurations (V3)

CREATE TABLE reward_configurations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action_type VARCHAR(50) NOT NULL,
    points INT NOT NULL,
    description VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_reward_config_action UNIQUE (action_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reward_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    citizen_id BIGINT NOT NULL,
    complaint_id BIGINT NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    points INT NOT NULL,
    reward_reason VARCHAR(255) NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'VERIFIED',
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_reward_tx_citizen FOREIGN KEY (citizen_id) REFERENCES users(id),
    CONSTRAINT fk_reward_tx_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    CONSTRAINT uk_reward_tx_unique UNIQUE (citizen_id, complaint_id, action_type),
    INDEX idx_reward_tx_citizen (citizen_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE citizen_achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    citizen_id BIGINT NOT NULL,
    achievement_name VARCHAR(80) NOT NULL,
    threshold_points INT NOT NULL,
    achieved_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_achieve_citizen FOREIGN KEY (citizen_id) REFERENCES users(id),
    CONSTRAINT uk_achieve_citizen_name UNIQUE (citizen_id, achievement_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO reward_configurations (action_type, points, description, active, updated_at) VALUES
('OFFICER_VERIFIED', 20, 'Complaint successfully verified and resolved by an officer', TRUE, NOW(6)),
('ADMIN_EVIDENCE_ACCEPTED', 5, 'Useful additional evidence accepted by Admin', TRUE, NOW(6)),
('CITIZEN_CONFIRMED_REPAIR', 5, 'Citizen confirms successful repair', TRUE, NOW(6));
