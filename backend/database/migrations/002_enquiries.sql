CREATE TABLE IF NOT EXISTS admission_enquiries (
  id CHAR(36) PRIMARY KEY,
  student_name VARCHAR(160) NOT NULL,
  parent_name VARCHAR(160) NULL,
  email VARCHAR(254) NULL,
  phone VARCHAR(24) NOT NULL,
  applying_class VARCHAR(24) NOT NULL,
  academic_stream VARCHAR(24) NULL,
  admission_type VARCHAR(24) NOT NULL,
  academic_year VARCHAR(24) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'New',
  follow_up_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  INDEX admissions_status_date (status, created_at),
  INDEX admissions_year_class (academic_year, applying_class, admission_type)
);

CREATE TABLE IF NOT EXISTS admission_followups (
  id CHAR(36) PRIMARY KEY,
  enquiry_id CHAR(36) NOT NULL,
  admin_id CHAR(36) NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (enquiry_id) REFERENCES admission_enquiries(id) ON DELETE CASCADE,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX followups_enquiry_date (enquiry_id, created_at)
);

CREATE TABLE IF NOT EXISTS contact_enquiries (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(254) NULL,
  phone VARCHAR(24) NULL,
  subject VARCHAR(200) NULL,
  message TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'Unread',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  INDEX contacts_status_date (status, created_at)
);
