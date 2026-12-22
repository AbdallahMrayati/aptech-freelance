USE jobex;

-- Idempotent, non-destructive additions required by the current API.
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='project_invitations' AND COLUMN_NAME='message')=0,
  'ALTER TABLE project_invitations ADD COLUMN message TEXT NULL AFTER freelancer_id',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='payments' AND COLUMN_NAME='project_step_id')=0,
  'ALTER TABLE payments ADD COLUMN project_step_id INT UNSIGNED NULL AFTER contract_id',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='payments' AND INDEX_NAME='idx_payments_step')=0,
  'ALTER TABLE payments ADD INDEX idx_payments_step (project_step_id)',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='payments' AND CONSTRAINT_NAME='fk_payments_step')=0,
  'ALTER TABLE payments ADD CONSTRAINT fk_payments_step FOREIGN KEY (project_step_id) REFERENCES project_steps(project_step_id)',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

CREATE TABLE IF NOT EXISTS app_records (
  record_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  record_type VARCHAR(60) NOT NULL,
  record_key VARCHAR(160) NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (record_id),
  UNIQUE KEY uq_app_record (user_id,record_type,record_key),
  KEY idx_app_records_type (user_id,record_type,updated_at),
  CONSTRAINT fk_app_records_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Safe demo seed: creates only the two example proposals if they do not exist.
INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can deliver the agreed scope with a clear review plan and staged handoff.',1000,21,'submitted'
FROM projects p JOIN freelancers f ON f.slug='omar' WHERE p.slug='shopify-redesign';
INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can prepare an accessible Arabic onboarding flow and validate the content with your product team.',350,7,'submitted'
FROM projects p JOIN freelancers f ON f.slug='lina' WHERE p.slug='arabic-onboarding';

INSERT INTO notifications (user_id,title,body)
SELECT u.user_id,'Your project is live','Shopify storefront redesign is accepting proposals.' FROM users u
WHERE u.email='samira@cedar.example'
AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id=u.user_id AND n.title='Your project is live');
INSERT INTO notifications (user_id,title,body)
SELECT u.user_id,'A project may fit your skills','Shopify storefront redesign is open for proposals.' FROM users u
WHERE u.email='omar@jobex.example'
AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id=u.user_id AND n.title='A project may fit your skills');
