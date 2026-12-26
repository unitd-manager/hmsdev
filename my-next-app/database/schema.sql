CREATE DATABASE IF NOT EXISTS northstar_care
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE northstar_care;

CREATE TABLE IF NOT EXISTS patient_visits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  patient_name VARCHAR(150) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  phone VARCHAR(40) NULL,
  clinician VARCHAR(150) NOT NULL,
  visit_date DATE NOT NULL,
  visit_time TIME NOT NULL,
  visit_type VARCHAR(60) NOT NULL,
  status VARCHAR(20) NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_patient_visits_patient_id (patient_id),
  KEY idx_patient_visits_visit_date (visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
