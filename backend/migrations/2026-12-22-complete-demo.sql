USE jobex;

CREATE TABLE IF NOT EXISTS contact_inquiries (
  inquiry_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  category VARCHAR(80) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (inquiry_id),
  KEY idx_contact_email (email, created_at),
  CONSTRAINT fk_contact_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO freelancer_portfolio (freelancer_id,title,description,media_url,sort_number)
SELECT freelancer_id,'Cedar checkout study','Mapped the mobile checkout path and proposed a shorter product-to-cart flow.','/images/maya.png',1 FROM freelancers WHERE slug='maya'
AND NOT EXISTS (SELECT 1 FROM freelancer_portfolio fp WHERE fp.freelancer_id=freelancers.freelancer_id AND fp.title='Cedar checkout study');
INSERT INTO freelancer_portfolio (freelancer_id,title,description,media_url,sort_number)
SELECT freelancer_id,'Arabic product glossary','Created bilingual product terms and help snippets for a mobile onboarding flow.','/images/lina.png',1 FROM freelancers WHERE slug='lina'
AND NOT EXISTS (SELECT 1 FROM freelancer_portfolio fp WHERE fp.freelancer_id=freelancers.freelancer_id AND fp.title='Arabic product glossary');
INSERT INTO freelancer_portfolio (freelancer_id,title,description,media_url,sort_number)
SELECT freelancer_id,'Northline identity system','Built a compact brand system with logo, type, and product UI foundations.','/images/storefront.png',1 FROM freelancers WHERE slug='amira'
AND NOT EXISTS (SELECT 1 FROM freelancer_portfolio fp WHERE fp.freelancer_id=freelancers.freelancer_id AND fp.title='Northline identity system');
DELETE p1 FROM freelancer_portfolio p1 INNER JOIN freelancer_portfolio p2 ON p1.freelancer_id=p2.freelancer_id AND p1.title=p2.title AND p1.portfolio_id>p2.portfolio_id;

INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can review the storefront UX and deliver a clearer collection and checkout flow before development starts.',1150,21,'submitted'
FROM projects p JOIN freelancers f ON f.slug='maya' WHERE p.slug='shopify-redesign';
INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can implement the theme updates and keep the current catalog structure intact.',980,24,'shortlisted'
FROM projects p JOIN freelancers f ON f.slug='amira' WHERE p.slug='shopify-redesign';
INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can design a confident identity system for the finance app, including logo, type, and product UI foundations.',4200,14,'submitted'
FROM projects p JOIN freelancers f ON f.slug='maya' WHERE p.slug='fintech-identity';
INSERT IGNORE INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days,status)
SELECT p.project_id,f.freelancer_id,'I can deliver a bilingual brand system and interface kit for the fintech launch.',4500,16,'submitted'
FROM projects p JOIN freelancers f ON f.slug='amira' WHERE p.slug='fintech-identity';

UPDATE projects p
JOIN clients c ON c.client_id=p.client_id
JOIN users u ON u.user_id=c.user_id
SET p.status='inProgress', p.done_percentage=35
WHERE p.slug='shopify-redesign' AND u.email='samira@cedar.example';

INSERT INTO contracts (project_id,freelancer_id,total_amount,status,started_at)
SELECT p.project_id,f.freelancer_id,1000.00,'active',CURDATE()
FROM projects p JOIN freelancers f ON f.slug='omar'
WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM contracts c WHERE c.project_id=p.project_id);

UPDATE proposals pr
JOIN projects p ON p.project_id=pr.project_id
JOIN freelancers f ON f.freelancer_id=pr.freelancer_id
SET pr.status='accepted'
WHERE p.slug='shopify-redesign' AND f.slug='omar';

INSERT INTO project_steps (project_id,title,description,status,amount_allocated,payment_status,due_date)
SELECT p.project_id,'Audit and structure','Review the current theme and confirm collection structure.','completed',250.00,'paid',DATE_ADD(CURDATE(), INTERVAL 5 DAY)
FROM projects p WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM project_steps s WHERE s.project_id=p.project_id AND s.title='Audit and structure');
INSERT INTO project_steps (project_id,title,description,status,amount_allocated,payment_status,due_date)
SELECT p.project_id,'Theme build','Update product and collection templates.','inProgress',500.00,'pending',DATE_ADD(CURDATE(), INTERVAL 14 DAY)
FROM projects p WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM project_steps s WHERE s.project_id=p.project_id AND s.title='Theme build');
INSERT INTO project_steps (project_id,title,description,status,amount_allocated,payment_status,due_date)
SELECT p.project_id,'QA and handoff','Test mobile checkout and deliver a handoff guide.','notStarted',250.00,'pending',DATE_ADD(CURDATE(), INTERVAL 21 DAY)
FROM projects p WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM project_steps s WHERE s.project_id=p.project_id AND s.title='QA and handoff');

INSERT INTO payments (contract_id,project_step_id,payer_user_id,amount,currency,status,provider_reference)
SELECT c.contract_id,s.project_step_id,u.user_id,250.00,'USD','succeeded','JBX-DEMO-1008'
FROM contracts c
JOIN projects p ON p.project_id=c.project_id
JOIN clients cl ON cl.client_id=p.client_id
JOIN users u ON u.user_id=cl.user_id
JOIN project_steps s ON s.project_id=p.project_id AND s.title='Audit and structure'
WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM payments pay WHERE pay.provider_reference='JBX-DEMO-1008');

INSERT INTO payments (contract_id,project_step_id,payer_user_id,amount,currency,status,provider_reference)
SELECT c.contract_id,s.project_step_id,u.user_id,500.00,'USD','pending','JBX-DEMO-1009'
FROM contracts c
JOIN projects p ON p.project_id=c.project_id
JOIN clients cl ON cl.client_id=p.client_id
JOIN users u ON u.user_id=cl.user_id
JOIN project_steps s ON s.project_id=p.project_id AND s.title='Theme build'
WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM payments pay WHERE pay.provider_reference='JBX-DEMO-1009');

INSERT INTO messages (project_id,sender_user_id,body)
SELECT p.project_id,u.user_id,'The first milestone is the store audit and collection structure.'
FROM projects p JOIN users u ON u.email='samira@cedar.example'
WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM messages m WHERE m.project_id=p.project_id AND m.body='The first milestone is the store audit and collection structure.');
INSERT INTO messages (project_id,sender_user_id,body)
SELECT p.project_id,u.user_id,'I can share the audit notes and two collection options by Thursday.'
FROM projects p JOIN users u ON u.email='omar@jobex.example'
WHERE p.slug='shopify-redesign'
AND NOT EXISTS (SELECT 1 FROM messages m WHERE m.project_id=p.project_id AND m.body='I can share the audit notes and two collection options by Thursday.');

INSERT IGNORE INTO project_invitations (project_id,freelancer_id,message,status)
SELECT p.project_id,f.freelancer_id,'Please review the Arabic onboarding brief and let us know if you are available this week.','invited'
FROM projects p JOIN freelancers f ON f.slug='lina' WHERE p.slug='arabic-onboarding';

INSERT IGNORE INTO saved_items (user_id,entity_type,entity_id)
SELECT u.user_id,'freelancer',f.freelancer_id FROM users u JOIN freelancers f ON f.slug IN ('omar','maya') WHERE u.email='samira@cedar.example';
INSERT IGNORE INTO saved_items (user_id,entity_type,entity_id)
SELECT u.user_id,'project',p.project_id FROM users u JOIN projects p ON p.slug IN ('arabic-onboarding','sales-dashboard') WHERE u.email='omar@jobex.example';

INSERT INTO notifications (user_id,title,body)
SELECT u.user_id,'Proposal accepted','Omar Nasser was hired for Shopify storefront redesign.' FROM users u
WHERE u.email='samira@cedar.example'
AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id=u.user_id AND n.title='Proposal accepted');
INSERT INTO notifications (user_id,title,body)
SELECT u.user_id,'You were hired','Cedar & Co. accepted your proposal for Shopify storefront redesign.' FROM users u
WHERE u.email='omar@jobex.example'
AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id=u.user_id AND n.title='You were hired');
INSERT INTO notifications (user_id,title,body)
SELECT u.user_id,'New invitation','Northline invited you to review Arabic onboarding copy.' FROM users u
WHERE u.email='lina@jobex.example'
AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.user_id=u.user_id AND n.title='New invitation');

INSERT IGNORE INTO projects (client_id,slug,title,category_id,work_place,description,min_budget,max_budget,duration_days,status,proposal_deadline,done_percentage)
SELECT c.client_id,'catalog-cleanup','Catalog cleanup and redirects',cat.category_id,'remote','Clean product records and add redirects for retired collection URLs.',400,650,10,'completed',DATE_SUB(CURDATE(), INTERVAL 10 DAY),100
FROM clients c JOIN users u ON u.user_id=c.user_id JOIN categories cat ON cat.slug='web'
WHERE u.email='samira@cedar.example';

INSERT INTO contracts (project_id,freelancer_id,total_amount,status,started_at,completed_at)
SELECT p.project_id,f.freelancer_id,620.00,'completed',DATE_SUB(CURDATE(), INTERVAL 24 DAY),DATE_SUB(CURDATE(), INTERVAL 8 DAY)
FROM projects p JOIN freelancers f ON f.slug='omar'
WHERE p.slug='catalog-cleanup'
AND NOT EXISTS (SELECT 1 FROM contracts c WHERE c.project_id=p.project_id);

INSERT INTO reviews (contract_id,reviewer_user_id,reviewee_user_id,rating,comment)
SELECT c.contract_id, client.user_id, freelancer.user_id, 5, 'Clear communication and a careful catalog cleanup.'
FROM contracts c
JOIN projects p ON p.project_id=c.project_id
JOIN clients cl ON cl.client_id=p.client_id
JOIN users client ON client.user_id=cl.user_id
JOIN freelancers f ON f.freelancer_id=c.freelancer_id
JOIN users freelancer ON freelancer.user_id=f.user_id
WHERE p.slug='catalog-cleanup'
AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.contract_id=c.contract_id AND r.reviewer_user_id=client.user_id);
