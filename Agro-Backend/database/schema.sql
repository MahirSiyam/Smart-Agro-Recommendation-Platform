-- Smart Agro Recommendation Platform — MySQL schema
CREATE DATABASE IF NOT EXISTS agro_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agro_platform;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  display_name VARCHAR(120) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS weather_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  location_query VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 6) DEFAULT NULL,
  lon DECIMAL(10, 6) DEFAULT NULL,
  temperature_c DECIMAL(6, 2) NOT NULL,
  rainfall_mm DECIMAL(10, 2) NOT NULL DEFAULT 0,
  humidity_pct DECIMAL(5, 2) DEFAULT NULL,
  description VARCHAR(120) DEFAULT NULL,
  raw_payload JSON DEFAULT NULL,
  fetched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_wh_location_fetched (location_query(64), fetched_at),
  KEY idx_wh_fetched (fetched_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recommendations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_uid CHAR(36) NOT NULL,
  user_id INT UNSIGNED DEFAULT NULL,
  weather_history_id BIGINT UNSIGNED DEFAULT NULL,
  location_query VARCHAR(255) NOT NULL,
  soil_type VARCHAR(64) NOT NULL,
  crop_name VARCHAR(120) NOT NULL,
  score DECIMAL(6, 2) NOT NULL,
  rank_position TINYINT UNSIGNED NOT NULL,
  temperature_c DECIMAL(6, 2) NOT NULL,
  rainfall_mm DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_rec_request (request_uid),
  KEY idx_rec_user_created (user_id, created_at),
  KEY idx_rec_location_created (location_query(64), created_at),
  KEY idx_rec_crop (crop_name(64)),
  KEY idx_rec_created (created_at),
  CONSTRAINT fk_rec_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_rec_weather FOREIGN KEY (weather_history_id) REFERENCES weather_history (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
