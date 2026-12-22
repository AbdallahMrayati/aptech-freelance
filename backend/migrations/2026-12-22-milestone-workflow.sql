USE jobex;

-- Keep existing milestone rows intact while adding explicit submission/review states.
ALTER TABLE project_steps
  MODIFY COLUMN status ENUM('notStarted','inProgress','submitted','revisionRequested','completed') NOT NULL DEFAULT 'notStarted';

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='project_steps' AND COLUMN_NAME='submission_notes')=0,
  'ALTER TABLE project_steps ADD COLUMN submission_notes TEXT NULL AFTER due_date',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='project_steps' AND COLUMN_NAME='review_feedback')=0,
  'ALTER TABLE project_steps ADD COLUMN review_feedback TEXT NULL AFTER submission_notes',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='project_steps' AND COLUMN_NAME='submitted_at')=0,
  'ALTER TABLE project_steps ADD COLUMN submitted_at DATETIME NULL AFTER review_feedback',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;

SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='project_steps' AND COLUMN_NAME='reviewed_at')=0,
  'ALTER TABLE project_steps ADD COLUMN reviewed_at DATETIME NULL AFTER submitted_at',
  'SELECT 1'
);
PREPARE migration_stmt FROM @ddl;
EXECUTE migration_stmt;
DEALLOCATE PREPARE migration_stmt;
