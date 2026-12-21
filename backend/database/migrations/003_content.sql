CREATE TABLE IF NOT EXISTS content_records (
  id CHAR(36) PRIMARY KEY,
  resource VARCHAR(80) CHARACTER SET ascii NOT NULL,
  slug VARCHAR(160) CHARACTER SET ascii NULL,
  singleton_key VARCHAR(80) NULL UNIQUE,
  fields LONGTEXT NOT NULL,
  published_fields LONGTEXT NULL,
  public_title VARCHAR(500) NULL,
  public_status VARCHAR(40) NULL,
  public_date DATE NULL,
  public_expiry DATE NULL,
  public_category VARCHAR(200) NULL,
  has_pdf BOOLEAN NOT NULL DEFAULT FALSE,
  published_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL,
  UNIQUE INDEX content_resource_slug (resource, slug),
  INDEX content_publication (resource, published_at, id),
  INDEX content_public_date (resource, public_status, public_date)
);

CREATE TABLE IF NOT EXISTS reference_values (
  kind VARCHAR(40) NOT NULL,
  label VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL,
  PRIMARY KEY (kind, label)
);

CREATE TABLE IF NOT EXISTS media_assets (
  id CHAR(36) PRIMARY KEY,
  storage_key VARCHAR(255) CHARACTER SET ascii NOT NULL UNIQUE,
  original_name VARCHAR(255) NOT NULL,
  content_type VARCHAR(80) NOT NULL,
  size_bytes INT UNSIGNED NOT NULL,
  uploaded_by CHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES admins(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS content_media (
  record_id CHAR(36) NOT NULL,
  asset_id CHAR(36) NOT NULL,
  publication ENUM('draft', 'public') NOT NULL,
  PRIMARY KEY (record_id, asset_id, publication),
  FOREIGN KEY (record_id) REFERENCES content_records(id) ON DELETE CASCADE,
  FOREIGN KEY (asset_id) REFERENCES media_assets(id) ON DELETE RESTRICT,
  INDEX media_publication (asset_id, publication)
);
