UPDATE contact_enquiries SET status = 'New' WHERE status = 'Unread';
UPDATE contact_enquiries SET status = 'Archived' WHERE status = 'Closed';
ALTER TABLE contact_enquiries
  MODIFY status VARCHAR(24) NOT NULL DEFAULT 'New',
  ADD COLUMN admin_notes TEXT NULL,
  ADD INDEX contacts_created_at (created_at);
