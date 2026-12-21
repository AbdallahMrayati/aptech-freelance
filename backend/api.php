<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5173');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Vary: Origin');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function respond(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function body(): array {
    $decoded = json_decode(file_get_contents('php://input') ?: '{}', true);
    return is_array($decoded) ? $decoded : [];
}

function authorizationHeader(): string {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header !== '') return $header;
    foreach (function_exists('getallheaders') ? getallheaders() : [] as $name => $value) {
        if (strcasecmp((string)$name, 'Authorization') === 0) return (string)$value;
    }
    return '';
}

function database(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $host = getenv('JOBEX_DB_HOST') ?: '127.0.0.1';
    $port = getenv('JOBEX_DB_PORT') ?: '3306';
    $name = getenv('JOBEX_DB_NAME') ?: 'jobex';
    $user = getenv('JOBEX_DB_USER') ?: 'root';
    $password = getenv('JOBEX_DB_PASSWORD') ?: '';
    $pdo = new PDO("mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4", $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function currentUser(PDO $pdo): ?array {
    $header = authorizationHeader();
    if (!preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) return null;
    $query = $pdo->prepare('SELECT u.user_id, u.full_name, u.email, u.role, c.client_id, f.freelancer_id FROM auth_tokens t JOIN users u ON u.user_id=t.user_id LEFT JOIN clients c ON c.user_id=u.user_id LEFT JOIN freelancers f ON f.user_id=u.user_id WHERE t.token_hash=? AND t.expires_at>NOW() LIMIT 1');
    $query->execute([hash('sha256', trim($matches[1]))]);
    $user = $query->fetch();
    if (!$user) return null;
    return ['id' => (int)$user['user_id'], 'name' => $user['full_name'], 'email' => $user['email'], 'role' => $user['role'], 'clientId' => $user['client_id'] ? (int)$user['client_id'] : null, 'freelancerId' => $user['freelancer_id'] ? (int)$user['freelancer_id'] : null];
}

function issueSession(PDO $pdo, int $userId): array {
    $token = bin2hex(random_bytes(32));
    $insert = $pdo->prepare('INSERT INTO auth_tokens (user_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(NOW(), INTERVAL 30 DAY))');
    $insert->execute([$userId, hash('sha256', $token)]);
    $query = $pdo->prepare('SELECT u.user_id,u.full_name,u.email,u.role,c.client_id,f.freelancer_id FROM users u LEFT JOIN clients c ON c.user_id=u.user_id LEFT JOIN freelancers f ON f.user_id=u.user_id WHERE u.user_id=?');
    $query->execute([$userId]);
    $row = $query->fetch();
    return ['token' => $token, 'user' => ['id' => (int)$row['user_id'], 'name' => $row['full_name'], 'email' => $row['email'], 'role' => $row['role'], 'clientId' => $row['client_id'] ? (int)$row['client_id'] : null, 'freelancerId' => $row['freelancer_id'] ? (int)$row['freelancer_id'] : null]];
}

function slugify(string $text): string {
    $slug = strtolower(trim((string)preg_replace('/[^a-zA-Z0-9]+/', '-', $text), '-'));
    return $slug !== '' ? $slug : 'project';
}

try {
    $remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';
    if (!in_array($remoteAddress, ['127.0.0.1', '::1'], true)) respond(['error' => 'This development API is available only on the local machine.'],403);
    $pdo = database();
    $method = $_SERVER['REQUEST_METHOD'];
    $action = $_GET['action'] ?? '';

    if ($method === 'GET' && $action === 'health') {
        $pdo->query('SELECT 1');
        respond(['ok' => true, 'database' => 'jobex']);
    }

    if ($method === 'GET' && $action === 'me') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Session expired. Please sign in again.'],401);
        respond(['user' => $user]);
    }

    if ($method === 'GET' && $action === 'categories') {
        $rows = $pdo->query('SELECT category_id AS id,slug,category_name AS name,description AS blurb FROM categories ORDER BY category_id')->fetchAll();
        respond(['data' => $rows]);
    }

    if ($method === 'GET' && $action === 'projects') {
        $sql = "SELECT p.project_id AS id,p.slug,p.title,p.description AS summary,p.min_budget AS minBudget,p.max_budget AS maxBudget,p.duration_days AS durationDays,p.work_place AS place,p.status,p.created_at AS createdAt,c.slug AS category,c.category_name AS categoryName,u.full_name AS client FROM projects p JOIN categories c ON c.category_id=p.category_id JOIN clients cl ON cl.client_id=p.client_id JOIN users u ON u.user_id=cl.user_id WHERE p.status='open'";
        $params = [];
        if (!empty($_GET['slug'])) { $sql .= ' AND p.slug=?'; $params[] = $_GET['slug']; }
        if (!empty($_GET['q'])) { $sql .= ' AND (p.title LIKE ? OR p.description LIKE ? OR c.category_name LIKE ?)'; $like = '%' . $_GET['q'] . '%'; array_push($params, $like, $like, $like); }
        $sql .= ' ORDER BY p.created_at DESC';
        $query = $pdo->prepare($sql);
        $query->execute($params);
        $rows = $query->fetchAll();
        foreach ($rows as &$row) {
            $row['id'] = (int)$row['id'];
            $row['minBudget'] = (float)$row['minBudget'];
            $row['maxBudget'] = (float)$row['maxBudget'];
            $row['durationDays'] = (int)$row['durationDays'];
            $row['budget'] = '$' . number_format($row['minBudget'], 0) . '–$' . number_format($row['maxBudget'], 0);
            $row['timing'] = $row['durationDays'] . ' days';
            $row['skills'] = [];
        }
        unset($row);
        if (!empty($rows)) {
            $ids = array_column($rows, 'id');
            $marks = implode(',', array_fill(0, count($ids), '?'));
            $query = $pdo->prepare("SELECT prs.project_id,s.skill_name FROM project_requirement_skills prs JOIN skills s ON s.skill_id=prs.skill_id WHERE prs.project_id IN ({$marks})");
            $query->execute($ids);
            $skills = [];
            foreach ($query->fetchAll() as $item) $skills[(int)$item['project_id']][] = $item['skill_name'];
            foreach ($rows as &$row) $row['skills'] = $skills[$row['id']] ?? [];
            unset($row);
        }
        respond(['data' => $rows]);
    }

    if ($method === 'GET' && $action === 'freelancers') {
        $query = $pdo->query("SELECT f.freelancer_id AS id,f.slug,u.full_name AS name,f.headline AS role,f.bio AS summary,f.hourly_rate AS rate,f.city,f.profile_image_path AS photo,f.rating,f.reviews_count AS reviews,f.available_status AS availability FROM freelancers f JOIN users u ON u.user_id=f.user_id ORDER BY f.rating DESC");
        $rows = $query->fetchAll();
        foreach ($rows as &$row) {
            $row['freelancerId'] = (int)$row['id']; $row['id'] = $row['slug']; $row['rate'] = (float)$row['rate']; $row['rating'] = (float)$row['rating']; $row['reviews'] = (int)$row['reviews'];
            $row['availability'] = $row['availability'] === 'available' ? 'Available now' : 'Currently busy';
        }
        unset($row);
        if ($rows) {
            $ids = array_column($rows, 'freelancerId'); $marks = implode(',', array_fill(0, count($ids), '?'));
            $query = $pdo->prepare("SELECT fs.freelancer_id,s.skill_name FROM freelancer_skills fs JOIN skills s ON s.skill_id=fs.skill_id WHERE fs.freelancer_id IN ({$marks})");
            $query->execute($ids); $skills = [];
            foreach ($query->fetchAll() as $item) $skills[(int)$item['freelancer_id']][] = $item['skill_name'];
            foreach ($rows as &$row) $row['skills'] = $skills[$row['freelancerId']] ?? [];
            unset($row);
        }
        respond(['data' => $rows]);
    }

    if ($method === 'POST' && $action === 'register') {
        $data = body();
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $password = (string)($data['password'] ?? '');
        $role = (string)($data['role'] ?? '');
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12 || !in_array($role, ['client','freelancer'], true)) respond(['error' => 'Check your name, email, password (12+ characters), and account type.'], 422);
        $pdo->beginTransaction();
        try {
            $insert = $pdo->prepare('INSERT INTO users (full_name,email,password_hash,role) VALUES (?,?,?,?)');
            $insert->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT),$role]);
            $userId = (int)$pdo->lastInsertId();
            if ($role === 'client') {
                $pdo->prepare('INSERT INTO clients (user_id,description) VALUES (?,?)')->execute([$userId,'JOBEX client']);
            } else {
                $slug = substr(slugify($name),0,100) . '-' . $userId;
                $pdo->prepare('INSERT INTO freelancers (user_id,slug,headline) VALUES (?,?,?)')->execute([$userId,$slug,'Independent professional']);
            }
            $session = issueSession($pdo,$userId);
            $pdo->commit();
            respond($session,201);
        } catch (PDOException $error) {
            $pdo->rollBack();
            if ((string)$error->getCode() === '23000') respond(['error' => 'An account with this email already exists.'],409);
            throw $error;
        }
    }

    if ($method === 'POST' && $action === 'login') {
        $data = body();
        $query = $pdo->prepare('SELECT user_id,password_hash FROM users WHERE email=? LIMIT 1');
        $query->execute([strtolower(trim((string)($data['email'] ?? '')))]);
        $row = $query->fetch();
        if (!$row || !password_verify((string)($data['password'] ?? ''),$row['password_hash'])) respond(['error' => 'Email or password is incorrect.'],401);
        respond(issueSession($pdo,(int)$row['user_id']));
    }

    if ($method === 'POST' && $action === 'logout') {
        $header = authorizationHeader();
        if (preg_match('/^Bearer\s+(.+)$/i',$header,$matches)) {
            $query = $pdo->prepare('DELETE FROM auth_tokens WHERE token_hash=?');
            $query->execute([hash('sha256',trim($matches[1]))]);
        }
        respond(['ok' => true]);
    }

    if ($method === 'POST' && $action === 'projects') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Sign in to post a project.'],401);
        if ($user['role'] !== 'client' || !$user['clientId']) respond(['error' => 'Only client accounts can post projects.'],403);
        $data = body();
        $title = trim((string)($data['title'] ?? ''));
        $description = trim((string)($data['description'] ?? ''));
        $category = trim((string)($data['category'] ?? 'web'));
        $min = filter_var(preg_replace('/[^0-9.]/','',(string)($data['minBudget'] ?? '')),FILTER_VALIDATE_FLOAT);
        $max = filter_var(preg_replace('/[^0-9.]/','',(string)($data['maxBudget'] ?? '')),FILTER_VALIDATE_FLOAT);
        $days = max(1,min(365,(int)($data['durationDays'] ?? 21)));
        if ($title === '' || $description === '' || $min === false || $max === false || $min < 0 || $max < $min) respond(['error' => 'Provide a title, description, and valid budget range.'],422);
        $categoryAliases = ['Web development'=>'web','Product design'=>'design','Design & creative'=>'design','Writing & translation'=>'writing'];
        $category = $categoryAliases[$category] ?? $category;
        $query = $pdo->prepare('SELECT category_id FROM categories WHERE slug=? OR category_name=? LIMIT 1');
        $query->execute([$category,$category]);
        $categoryId = $query->fetchColumn();
        if (!$categoryId) respond(['error' => 'Choose a valid project category.'],422);
        $slug = substr(slugify($title),0,125) . '-' . bin2hex(random_bytes(3));
        $query = $pdo->prepare("INSERT INTO projects (client_id,slug,title,category_id,work_place,description,min_budget,max_budget,duration_days,status,proposal_deadline) VALUES (?,?,?,?,'remote',?,?,?,?,'open',DATE_ADD(CURDATE(),INTERVAL 30 DAY))");
        $query->execute([$user['clientId'],$slug,$title,(int)$categoryId,$description,$min,$max,$days]);
        $projectId = (int)$pdo->lastInsertId();
        $skillNames = preg_split('/[,·|]+/',(string)($data['skills'] ?? ''),-1,PREG_SPLIT_NO_EMPTY);
        $skillQuery = $pdo->prepare('SELECT skill_id FROM skills WHERE category_id=? AND LOWER(skill_name)=LOWER(?) LIMIT 1');
        $linkSkill = $pdo->prepare("INSERT IGNORE INTO project_requirement_skills (project_id,skill_id,is_required) VALUES (?,?,'required')");
        foreach (array_slice(array_unique(array_map('trim',$skillNames)),0,12) as $skillName) {
            if ($skillName === '') continue;
            $skillQuery->execute([(int)$categoryId,$skillName]);
            $skillId = $skillQuery->fetchColumn();
            if ($skillId) $linkSkill->execute([$projectId,(int)$skillId]);
        }
        respond(['id' => $projectId,'slug' => $slug,'title' => $title],201);
    }

    respond(['error' => 'API route not found.'],404);
} catch (Throwable $error) {
    error_log('[JOBEX API] ' . $error->getMessage());
    respond(['error' => 'The JOBEX API could not complete the request. Check that MariaDB is running and the schema is imported.'],500);
}
