SET SESSION sql_mode = CONCAT_WS(',', NULLIF(@@SESSION.sql_mode, ''), 'STRICT_ALL_TABLES');
UPDATE admission_enquiries SET admission_type = NULL WHERE admission_type = '';
ALTER TABLE admission_enquiries
  CHANGE COLUMN applying_class class_of_interest VARCHAR(30) NULL,
  MODIFY COLUMN admission_type ENUM('day_scholar', 'residential') NULL DEFAULT NULL,
  MODIFY COLUMN academic_stream VARCHAR(50) NULL DEFAULT NULL;
