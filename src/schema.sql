
CREATE DATABASE IF NOT EXISTS qsoft_contact
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE qsoft_contact;

CREATE TABLE IF NOT EXISTS contact_submissions (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  first_name    VARCHAR(100)  NOT NULL,
  last_name     VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL,
  phone         VARCHAR(30)       NULL,
  company       VARCHAR(150)      NULL,
  service       ENUM(
                  'Web Development',
                  'Mobile App Development',
                  'ERP / CRM Systems',
                  'Network & Infrastructure',
                  'Cloud & DevOps',
                  'Government Solutions',
                  'Other'
                ) NOT NULL,
  message       TEXT          NOT NULL,
  email_sent    TINYINT(1)    NOT NULL DEFAULT 0,
  submitted_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_email     (email),
  INDEX idx_submitted (submitted_at),
  INDEX idx_service   (service)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;