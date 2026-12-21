ALTER TABLE admission_enquiries
  ADD COLUMN enquiry_reference VARCHAR(50) NULL,
  ADD COLUMN request_fingerprint CHAR(64) NULL,
  MODIFY student_name VARCHAR(160) NULL,
  MODIFY applying_class VARCHAR(24) NULL,
  MODIFY admission_type VARCHAR(24) NULL,
  ADD UNIQUE INDEX admissions_reference (enquiry_reference),
  ADD INDEX admissions_followup_date (follow_up_date),
  ADD INDEX admissions_created_at (created_at);
UPDATE admission_enquiries
SET enquiry_reference = CONCAT('SGS-ADM-', LEFT(academic_year, 4), '-', UPPER(REPLACE(id, '-', '')))
WHERE enquiry_reference IS NULL;
UPDATE admission_enquiries SET admission_type = 'day_scholar' WHERE admission_type = 'Day Scholar';
UPDATE admission_enquiries SET admission_type = 'residential' WHERE admission_type = 'Residential';
ALTER TABLE admission_followups
  ADD COLUMN communication_type VARCHAR(16) NOT NULL DEFAULT 'other',
  ADD COLUMN next_follow_up_date DATE NULL;
