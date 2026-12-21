CREATE DATABASE IF NOT EXISTS jobex CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jobex;

CREATE TABLE IF NOT EXISTS users (
  user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('client','freelancer') NOT NULL,
  mobile VARCHAR(30) NULL,
  email_verified_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id), UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_tokens (
  token_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_id), UNIQUE KEY uq_auth_token_hash (token_hash), KEY idx_auth_user (user_id),
  CONSTRAINT fk_auth_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS clients (
  client_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  company_name VARCHAR(150) NULL,
  description TEXT NULL,
  profile_image_path VARCHAR(500) NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (client_id), UNIQUE KEY uq_clients_user (user_id),
  CONSTRAINT fk_clients_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS freelancers (
  freelancer_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  slug VARCHAR(120) NOT NULL,
  headline VARCHAR(160) NOT NULL DEFAULT 'Independent professional',
  bio TEXT NULL,
  available_status ENUM('available','busy') NOT NULL DEFAULT 'available',
  available_from DATE NULL,
  description TEXT NULL,
  hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 0,
  city VARCHAR(100) NULL,
  profile_image_path VARCHAR(500) NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0,
  reviews_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (freelancer_id), UNIQUE KEY uq_freelancers_user (user_id), UNIQUE KEY uq_freelancers_slug (slug),
  CONSTRAINT fk_freelancers_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  category_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(100) NOT NULL,
  category_name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  PRIMARY KEY (category_id), UNIQUE KEY uq_categories_slug (slug), UNIQUE KEY uq_categories_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  skill_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  skill_name VARCHAR(100) NOT NULL,
  PRIMARY KEY (skill_id), UNIQUE KEY uq_skill_category (category_id, skill_name), KEY idx_skills_category (category_id),
  CONSTRAINT fk_skills_category FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  project_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  client_id INT UNSIGNED NOT NULL,
  slug VARCHAR(150) NOT NULL,
  title VARCHAR(180) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  work_place ENUM('remote','hybrid','onsite') NOT NULL DEFAULT 'remote',
  description TEXT NOT NULL,
  min_budget DECIMAL(10,2) NOT NULL,
  max_budget DECIMAL(10,2) NOT NULL,
  duration_days SMALLINT UNSIGNED NOT NULL,
  status ENUM('open','inProgress','inReview','completed','cancelled') NOT NULL DEFAULT 'open',
  proposal_deadline DATE NULL,
  done_percentage TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id), UNIQUE KEY uq_projects_slug (slug), KEY idx_projects_category_status (category_id,status), KEY idx_projects_client (client_id),
  CONSTRAINT fk_projects_client FOREIGN KEY (client_id) REFERENCES clients(client_id) ON DELETE CASCADE,
  CONSTRAINT fk_projects_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS freelancer_skills (
  freelancer_id INT UNSIGNED NOT NULL,
  skill_id INT UNSIGNED NOT NULL,
  verified_status ENUM('with_certificate','with_client','no') NOT NULL DEFAULT 'no',
  PRIMARY KEY (freelancer_id,skill_id), KEY idx_freelancer_skills_skill (skill_id),
  CONSTRAINT fk_fs_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id) ON DELETE CASCADE,
  CONSTRAINT fk_fs_skill FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS freelancer_portfolio (
  portfolio_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  freelancer_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  media_url VARCHAR(1000) NULL,
  sort_number SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (portfolio_id), KEY idx_portfolio_freelancer (freelancer_id),
  CONSTRAINT fk_portfolio_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_requirement_skills (
  requirement_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  skill_id INT UNSIGNED NOT NULL,
  is_required ENUM('required','recommended') NOT NULL DEFAULT 'required',
  PRIMARY KEY (requirement_id), UNIQUE KEY uq_project_skill (project_id,skill_id), KEY idx_requirement_skill (skill_id),
  CONSTRAINT fk_requirement_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  CONSTRAINT fk_requirement_skill FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS proposals (
  proposal_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  freelancer_id INT UNSIGNED NOT NULL,
  cover_letter TEXT NOT NULL,
  proposed_amount DECIMAL(10,2) NOT NULL,
  estimated_days SMALLINT UNSIGNED NOT NULL,
  status ENUM('submitted','shortlisted','accepted','rejected') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (proposal_id), UNIQUE KEY uq_proposal_project_freelancer (project_id,freelancer_id), KEY idx_proposals_freelancer (freelancer_id),
  CONSTRAINT fk_proposals_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  CONSTRAINT fk_proposals_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_invitations (
  invitation_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  freelancer_id INT UNSIGNED NOT NULL,
  status ENUM('invited','accepted','declined') NOT NULL DEFAULT 'invited',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (invitation_id), UNIQUE KEY uq_invitation_project_freelancer (project_id,freelancer_id),
  CONSTRAINT fk_invite_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  CONSTRAINT fk_invite_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contracts (
  contract_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  freelancer_id INT UNSIGNED NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('active','completed','disputed','cancelled') NOT NULL DEFAULT 'active',
  started_at DATE NULL,
  completed_at DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (contract_id), UNIQUE KEY uq_contract_project (project_id), KEY idx_contract_freelancer (freelancer_id),
  CONSTRAINT fk_contract_project FOREIGN KEY (project_id) REFERENCES projects(project_id),
  CONSTRAINT fk_contract_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_steps (
  project_step_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  status ENUM('notStarted','inProgress','completed') NOT NULL DEFAULT 'notStarted',
  amount_allocated DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_status ENUM('pending','paid','refunded') NOT NULL DEFAULT 'pending',
  due_date DATE NULL,
  PRIMARY KEY (project_step_id), KEY idx_steps_project (project_id),
  CONSTRAINT fk_steps_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
  payment_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  contract_id INT UNSIGNED NOT NULL,
  payer_user_id INT UNSIGNED NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  status ENUM('pending','succeeded','failed','refunded') NOT NULL DEFAULT 'pending',
  provider_reference VARCHAR(190) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (payment_id), KEY idx_payments_contract (contract_id),
  CONSTRAINT fk_payments_contract FOREIGN KEY (contract_id) REFERENCES contracts(contract_id),
  CONSTRAINT fk_payments_payer FOREIGN KEY (payer_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  message_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  sender_user_id INT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id), KEY idx_messages_project_time (project_id,sent_at),
  CONSTRAINT fk_messages_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
  review_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  contract_id INT UNSIGNED NOT NULL,
  reviewer_user_id INT UNSIGNED NOT NULL,
  reviewee_user_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (review_id), UNIQUE KEY uq_contract_reviewer (contract_id,reviewer_user_id),
  CONSTRAINT fk_reviews_contract FOREIGN KEY (contract_id) REFERENCES contracts(contract_id),
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_reviews_reviewee FOREIGN KEY (reviewee_user_id) REFERENCES users(user_id),
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS saved_items (
  user_id INT UNSIGNED NOT NULL,
  entity_type ENUM('project','freelancer') NOT NULL,
  entity_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id,entity_type,entity_id),
  CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  notification_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (notification_id), KEY idx_notifications_user (user_id,created_at),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO categories (slug,category_name,description) VALUES
('design','Design & creative','Brand identity, UX design, illustration'),
('web','Web development','Shopify, CMS, responsive sites, integrations'),
('writing','Writing & translation','Copywriting, editing, Arabic localization'),
('marketing','Digital marketing','SEO, paid ads, email campaigns'),
('video','Video & animation','Editing, motion, explainers'),
('data','Data & analytics','Dashboards, research, reporting'),
('business','Business support','Admin, operations, bookkeeping'),
('mobile','Mobile development','iOS, Android, cross-platform apps');

INSERT IGNORE INTO skills (category_id,skill_name)
SELECT category_id, skill_name FROM (
  SELECT 'design' slug,'UX research' skill_name UNION ALL SELECT 'design','Prototyping' UNION ALL SELECT 'design','Figma' UNION ALL SELECT 'design','Branding' UNION ALL SELECT 'design','Arabic UI' UNION ALL
  SELECT 'web','Shopify' UNION ALL SELECT 'web','Liquid' UNION ALL SELECT 'web','React' UNION ALL SELECT 'web','Responsive development' UNION ALL SELECT 'web','Checkout' UNION ALL SELECT 'web','Catalog migration' UNION ALL
  SELECT 'writing','Localization' UNION ALL SELECT 'writing','UX writing' UNION ALL SELECT 'writing','SEO' UNION ALL SELECT 'writing','Copywriting' UNION ALL
  SELECT 'marketing','SEO' UNION ALL SELECT 'marketing','Paid ads' UNION ALL SELECT 'marketing','Email campaigns' UNION ALL
  SELECT 'video','Video editing' UNION ALL SELECT 'video','Motion design' UNION ALL SELECT 'video','Animation' UNION ALL
  SELECT 'data','Dashboards' UNION ALL SELECT 'data','Reporting' UNION ALL SELECT 'data','Analytics' UNION ALL
  SELECT 'business','Operations' UNION ALL SELECT 'business','Bookkeeping' UNION ALL
  SELECT 'mobile','React Native' UNION ALL SELECT 'mobile','iOS' UNION ALL SELECT 'mobile','Android'
) seed JOIN categories c ON c.slug=seed.slug;

SET @demo_hash = '$2y$12$izw.w3ESpABTAzBuN2Mytuf9e0IU2iCAGcKSNN8TtZEkmjBBXnkLu';
INSERT IGNORE INTO users (full_name,email,password_hash,role,email_verified_at) VALUES
('Samira Saleh','samira@cedar.example',@demo_hash,'client',NOW()),
('Northline Studio','client@northline.example',@demo_hash,'client',NOW()),
('Maya Haddad','maya@jobex.example',@demo_hash,'freelancer',NOW()),
('Omar Nasser','omar@jobex.example',@demo_hash,'freelancer',NOW()),
('Lina Mansour','lina@jobex.example',@demo_hash,'freelancer',NOW()),
('Amira Haddad','amira@jobex.example',@demo_hash,'freelancer',NOW());

INSERT IGNORE INTO clients (user_id,company_name,description,rating)
SELECT user_id, CASE email WHEN 'samira@cedar.example' THEN 'Cedar & Co.' ELSE 'Northline' END,
  'A verified client hiring independent professionals.',4.8 FROM users WHERE email IN ('samira@cedar.example','client@northline.example');

INSERT IGNORE INTO freelancers (user_id,slug,headline,bio,available_status,available_from,description,hourly_rate,city,profile_image_path,rating,reviews_count)
SELECT u.user_id, seed.slug, seed.headline, seed.bio, 'available', CURDATE(), seed.bio, seed.hourly_rate, seed.city, seed.photo, seed.rating, seed.reviews
FROM users u JOIN (
  SELECT 'maya@jobex.example' email,'maya' slug,'Product designer' headline,'Designs product flows that stay clear from the first brief through handoff.' bio,65.00 hourly_rate,'Amman' city,'/images/maya.png' photo,4.9 rating,22 reviews UNION ALL
  SELECT 'omar@jobex.example','omar','Full-stack developer','I build Shopify storefronts and React apps for small teams. My process starts with an audit, then uses a staging theme for review. ',70.00,'Dubai','/images/omar.png',4.9,34 UNION ALL
  SELECT 'lina@jobex.example','lina','Arabic copywriter','Writes Arabic and English product copy with a short path from brief to published lines.',45.00,'Cairo','/images/lina.png',4.8,21 UNION ALL
  SELECT 'amira@jobex.example','amira','Brand & UI designer','Brand systems and product UI for early-stage startups, in English and Arabic.',80.00,'Beirut','',5.0,16
) seed ON seed.email=u.email;

INSERT IGNORE INTO freelancer_skills (freelancer_id,skill_id,verified_status)
SELECT f.freelancer_id,s.skill_id,'with_client' FROM freelancers f JOIN users u ON u.user_id=f.user_id
JOIN skills s ON (u.email='maya@jobex.example' AND s.skill_name IN ('UX research','Prototyping','Figma'))
 OR (u.email='omar@jobex.example' AND s.skill_name IN ('Shopify','Liquid','React'))
 OR (u.email='lina@jobex.example' AND s.skill_name IN ('Localization','UX writing','SEO'))
 OR (u.email='amira@jobex.example' AND s.skill_name IN ('Figma','Branding','Arabic UI'));

INSERT IGNORE INTO projects (client_id,slug,title,category_id,work_place,description,min_budget,max_budget,duration_days,status,proposal_deadline)
SELECT c.client_id, seed.slug,seed.title,cat.category_id,'remote',seed.description,seed.min_budget,seed.max_budget,seed.duration_days,'open',DATE_ADD(CURDATE(),INTERVAL 30 DAY)
FROM clients c JOIN users u ON u.user_id=c.user_id JOIN (
  SELECT 'samira@cedar.example' email,'shopify-redesign' slug,'Shopify storefront redesign' title,'Cedar & Co. needs a clearer product and collection browsing experience. Refresh the current Shopify theme and reduce friction at mobile checkout.' description,800.00 min_budget,1200.00 max_budget,21 duration_days,'web' category_slug UNION ALL
  SELECT 'client@northline.example','arabic-onboarding','Arabic onboarding copy','Adapt a mobile app onboarding flow and help text for Arabic-speaking users.',250,400,7,'writing' UNION ALL
  SELECT 'client@northline.example','sales-dashboard','Monthly sales dashboard','Combine sales exports into a clear dashboard the team can update each month.',450,700,14,'data' UNION ALL
  SELECT 'client@northline.example','shopify-migration','Shopify catalog migration','Move product records and redirects safely to a new Shopify store.',600,900,21,'web' UNION ALL
  SELECT 'client@northline.example','fintech-identity','Brand identity for a fintech app','Shape a clear, confident identity for a personal finance app.',3000,5000,14,'design'
) seed ON seed.email=u.email JOIN categories cat ON cat.slug=seed.category_slug;

INSERT IGNORE INTO project_requirement_skills (project_id,skill_id,is_required)
SELECT p.project_id,s.skill_id,'required' FROM projects p JOIN skills s ON
 (p.slug='shopify-redesign' AND s.skill_name IN ('Shopify','Liquid','Responsive development')) OR
 (p.slug='arabic-onboarding' AND s.skill_name IN ('Localization','UX writing')) OR
 (p.slug='sales-dashboard' AND s.skill_name IN ('Dashboards','Reporting')) OR
 (p.slug='shopify-migration' AND s.skill_name IN ('Shopify','Catalog migration')) OR
 (p.slug='fintech-identity' AND s.skill_name IN ('Branding','Figma'));

INSERT IGNORE INTO freelancer_portfolio (freelancer_id,title,description,media_url,sort_number)
SELECT freelancer_id,'Northline Shopify rebuild','Collection filtering, product page updates, and mobile checkout QA.','/images/storefront.png',1 FROM freelancers WHERE slug='omar';
