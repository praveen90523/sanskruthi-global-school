CREATE TABLE IF NOT EXISTS roles (
  name VARCHAR(40) PRIMARY KEY
);
INSERT IGNORE INTO roles (name) VALUES ('Super Admin'), ('Content Manager'), ('Admission Manager');

CREATE TABLE IF NOT EXISTS admins (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(254) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
  password_hash VARCHAR(100) NULL,
  role VARCHAR(40) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  last_login DATETIME NULL,
  image VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  FOREIGN KEY (role) REFERENCES roles(name),
  INDEX admins_role_active (role, active, id)
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id CHAR(36) PRIMARY KEY,
  admin_id CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
  INDEX sessions_expires (expires_at)
);

CREATE TABLE IF NOT EXISTS admin_password_resets (
  token_hash CHAR(64) PRIMARY KEY,
  admin_id CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id CHAR(36) NULL,
  resource VARCHAR(80) NOT NULL,
  record_id CHAR(36) NULL,
  action VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX audit_resource (resource, created_at)
);
