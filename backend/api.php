<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = ['http://127.0.0.1:5173', 'http://localhost:5173', 'https://aptech-freelance.abdullahmrayati.com'];
if (in_array($origin, $allowedOrigins, true)) header("Access-Control-Allow-Origin: {$origin}");
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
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
    $config = [];
    $configFile = __DIR__ . '/config.php';
    if (is_file($configFile)) {
        $loaded = require $configFile;
        if (is_array($loaded)) $config = $loaded;
    }
    $host = getenv('JOBEX_DB_HOST') ?: ($config['host'] ?? '127.0.0.1');
    $port = getenv('JOBEX_DB_PORT') ?: ($config['port'] ?? '3306');
    $name = getenv('JOBEX_DB_NAME') ?: ($config['name'] ?? 'jobex');
    $user = getenv('JOBEX_DB_USER') ?: ($config['user'] ?? 'root');
    $password = getenv('JOBEX_DB_PASSWORD') ?: ($config['password'] ?? '');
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
        $rows = $pdo->query('SELECT category_id AS categoryId,slug AS id,category_name AS name,description AS blurb FROM categories ORDER BY category_id')->fetchAll();
        respond(['data' => $rows]);
    }

    if ($method === 'GET' && $action === 'projects') {
        $user = currentUser($pdo);
        $mine = ($_GET['mine'] ?? '') === '1';
        if ($mine && (!$user || !$user['clientId'])) respond(['error' => 'Sign in as a client to view your projects.'],401);
        $sql = "SELECT p.project_id AS id,p.slug,p.title,p.description AS summary,p.min_budget AS minBudget,p.max_budget AS maxBudget,p.duration_days AS durationDays,p.work_place AS place,p.status,p.created_at AS createdAt,c.slug AS category,c.category_name AS categoryName,u.full_name AS client FROM projects p JOIN categories c ON c.category_id=p.category_id JOIN clients cl ON cl.client_id=p.client_id JOIN users u ON u.user_id=cl.user_id WHERE 1=1";
        $params = [];
        if (!$mine && empty($_GET['slug'])) $sql .= " AND p.status='open'";
        if ($mine) { $sql .= ' AND p.client_id=?'; $params[] = $user['clientId']; }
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
        $sql="SELECT DISTINCT f.freelancer_id AS id,f.slug,u.full_name AS name,f.headline AS role,f.bio AS summary,f.hourly_rate AS rate,f.city,f.profile_image_path AS photo,f.rating,f.reviews_count AS reviews,f.available_status AS availability FROM freelancers f JOIN users u ON u.user_id=f.user_id";
        $params=[];
        $where=[];
        if(!empty($_GET['category'])){$sql.=' JOIN freelancer_skills fsc ON fsc.freelancer_id=f.freelancer_id JOIN skills sc ON sc.skill_id=fsc.skill_id JOIN categories cc ON cc.category_id=sc.category_id';$where[]='cc.slug=?';$params[]=$_GET['category'];}
        if(!empty($_GET['slug'])){$where[]='f.slug=?';$params[]=$_GET['slug'];}
        if($where)$sql.=' WHERE '.implode(' AND ',$where);
        $sql.=' ORDER BY f.rating DESC';$query=$pdo->prepare($sql);$query->execute($params);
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
        if (!empty($_GET['slug']) && $rows) {
            $freelancerId = (int)$rows[0]['freelancerId'];
            $query = $pdo->prepare('SELECT portfolio_id AS id,title,description,media_url AS mediaUrl,sort_number AS sortNumber FROM freelancer_portfolio WHERE freelancer_id=? ORDER BY sort_number,portfolio_id DESC');
            $query->execute([$freelancerId]);
            $rows[0]['portfolio'] = $query->fetchAll();
            $query = $pdo->prepare('SELECT r.rating,r.comment,r.created_at AS createdAt,reviewer.full_name AS reviewerName FROM reviews r JOIN users reviewer ON reviewer.user_id=r.reviewer_user_id JOIN contracts c ON c.contract_id=r.contract_id WHERE c.freelancer_id=? AND r.reviewee_user_id=(SELECT user_id FROM freelancers WHERE freelancer_id=?) ORDER BY r.created_at DESC');
            $query->execute([$freelancerId, $freelancerId]);
            $rows[0]['reviewItems'] = $query->fetchAll();
        }
        respond(['data' => $rows]);
    }

    if ($method === 'GET' && $action === 'skills') {
        $rows = $pdo->query('SELECT s.skill_id AS id,s.skill_name AS name,c.slug AS category FROM skills s JOIN categories c ON c.category_id=s.category_id ORDER BY c.category_id,s.skill_name')->fetchAll();
        respond(['data' => $rows]);
    }

    if ($action === 'records') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Sign in to load or save your data.'],401);
        $recordType = trim((string)($_GET['type'] ?? ''));
        if (!preg_match('/^[a-z][a-z0-9_-]{1,59}$/', $recordType)) respond(['error' => 'Invalid record type.'],422);
        if ($method === 'GET') {
            $recordKey = trim((string)($_GET['key'] ?? ''));
            $sql = 'SELECT record_key AS recordKey,payload,updated_at AS updatedAt FROM app_records WHERE user_id=? AND record_type=?';
            $params = [$user['id'],$recordType];
            if ($recordKey !== '') { $sql .= ' AND record_key=?'; $params[] = $recordKey; }
            $sql .= ' ORDER BY updated_at DESC LIMIT 200';
            $query = $pdo->prepare($sql);
            $query->execute($params);
            $rows = $query->fetchAll();
            foreach ($rows as &$row) $row['payload'] = json_decode((string)$row['payload'],true) ?? [];
            unset($row);
            respond(['data' => $rows]);
        }
        if ($method === 'POST') {
            $data = body();
            $recordKey = trim((string)($data['key'] ?? ''));
            $payload = $data['payload'] ?? null;
            if ($recordKey === '' || strlen($recordKey) > 160 || !is_array($payload)) respond(['error' => 'Provide a key and JSON object payload.'],422);
            $json = json_encode($payload,JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            if ($json === false || strlen($json) > 65535) respond(['error' => 'Record content is invalid or too large.'],413);
            $query = $pdo->prepare('INSERT INTO app_records (user_id,record_type,record_key,payload) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE payload=VALUES(payload)');
            $query->execute([$user['id'],$recordType,$recordKey,$json]);
            respond(['ok' => true,'recordKey' => $recordKey],201);
        }
        if ($method === 'DELETE') {
            $recordKey = trim((string)($_GET['key'] ?? ''));
            if ($recordKey === '') respond(['error' => 'Provide a record key.'],422);
            $query = $pdo->prepare('DELETE FROM app_records WHERE user_id=? AND record_type=? AND record_key=?');
            $query->execute([$user['id'],$recordType,$recordKey]);
            respond(['ok' => true]);
        }
        respond(['error' => 'Unsupported records method.'],405);
    }

    if ($action === 'profile') {
        $user=currentUser($pdo); if (!$user) respond(['error'=>'Sign in to load or save your profile.'],401);
        if ($method==='GET') {
            if ($user['role']==='freelancer') {
                $query=$pdo->prepare('SELECT u.full_name AS name,u.email,f.slug,f.headline AS title,f.bio,f.hourly_rate AS rate,f.city,f.available_status AS availability FROM users u JOIN freelancers f ON f.user_id=u.user_id WHERE u.user_id=?');
                $query->execute([$user['id']]); $profile=$query->fetch();
                $query=$pdo->prepare('SELECT s.skill_name FROM freelancer_skills fs JOIN skills s ON s.skill_id=fs.skill_id WHERE fs.freelancer_id=?'); $query->execute([$user['freelancerId']]);
                $profile['skills']=array_column($query->fetchAll(),'skill_name');
            } else {
                $query=$pdo->prepare('SELECT u.full_name AS name,u.email,u.mobile,c.company_name AS company,c.description FROM users u JOIN clients c ON c.user_id=u.user_id WHERE u.user_id=?'); $query->execute([$user['id']]); $profile=$query->fetch();
            }
            respond(['data'=>$profile ?: []]);
        }
        if ($method==='POST') {
            $data=body(); $name=trim((string)($data['name'] ?? $user['name']));
            if ($name==='') respond(['error'=>'Name is required.'],422);
            $pdo->beginTransaction();
            try {
                if (array_key_exists('name',$data)) {$query=$pdo->prepare('UPDATE users SET full_name=? WHERE user_id=?'); $query->execute([$name,$user['id']]);}
                if ($user['role']==='freelancer') {
                    $fields=[];$values=[];
                    foreach(['title'=>'headline','bio'=>'bio','city'=>'city'] as $input=>$column) if(array_key_exists($input,$data)){$fields[]="{$column}=?";$values[]=trim((string)$data[$input]);}
                    if(array_key_exists('rate',$data)){$fields[]='hourly_rate=?';$values[]=max(0,(float)preg_replace('/[^0-9.]/','',(string)$data['rate']));}
                    if(array_key_exists('availability',$data)){$fields[]='available_status=?';$values[]=in_array($data['availability'],['busy','unavailable','Currently busy'],true)?'busy':'available';}
                    if($fields){$values[]=$user['id'];$query=$pdo->prepare('UPDATE freelancers SET '.implode(',',$fields).' WHERE user_id=?');$query->execute($values);}
                    if (isset($data['skills']) && is_array($data['skills'])) {
                        $pdo->prepare('DELETE FROM freelancer_skills WHERE freelancer_id=?')->execute([$user['freelancerId']]);
                        $lookup=$pdo->prepare('SELECT skill_id FROM skills WHERE LOWER(skill_name)=LOWER(?) LIMIT 1');
                        $insert=$pdo->prepare("INSERT IGNORE INTO freelancer_skills (freelancer_id,skill_id,verified_status) VALUES (?,?, 'no')");
                        foreach(array_slice(array_unique($data['skills']),0,30) as $skill){$lookup->execute([trim((string)$skill)]);$skillId=$lookup->fetchColumn();if($skillId)$insert->execute([$user['freelancerId'],(int)$skillId]);}
                    }
                } else {
                    $fields=[];$values=[];
                    foreach(['company'=>'company_name','description'=>'description'] as $input=>$column) if(array_key_exists($input,$data)){$fields[]="{$column}=?";$values[]=trim((string)$data[$input]);}
                    if($fields){$values[]=$user['id'];$query=$pdo->prepare('UPDATE clients SET '.implode(',',$fields).' WHERE user_id=?');$query->execute($values);}
                    if (isset($data['mobile'])) {$query=$pdo->prepare('UPDATE users SET mobile=? WHERE user_id=?');$query->execute([(string)$data['mobile'],$user['id']]);}
                }
                $pdo->commit(); respond(['ok'=>true]);
            } catch(Throwable $error){$pdo->rollBack();throw $error;}
        }
    }

    if ($action === 'portfolio') {
        $user=currentUser($pdo); if (!$user || !$user['freelancerId']) respond(['error'=>'Sign in as a freelancer to manage portfolio.'],401);
        if ($method==='GET') {$query=$pdo->prepare('SELECT portfolio_id AS id,title,description,media_url AS mediaUrl,sort_number AS sortNumber FROM freelancer_portfolio WHERE freelancer_id=? ORDER BY sort_number,portfolio_id DESC');$query->execute([$user['freelancerId']]);respond(['data'=>$query->fetchAll()]);}
        if ($method==='POST') {$data=body();$title=trim((string)($data['title'] ?? ''));if($title==='')respond(['error'=>'Portfolio title is required.'],422);$query=$pdo->prepare('INSERT INTO freelancer_portfolio (freelancer_id,title,description,media_url) VALUES (?,?,?,?)');$query->execute([$user['freelancerId'],$title,(string)($data['description'] ?? ''),(string)($data['mediaUrl'] ?? '')]);respond(['ok'=>true,'id'=>(int)$pdo->lastInsertId()],201);}
        if ($method==='DELETE') {$query=$pdo->prepare('DELETE FROM freelancer_portfolio WHERE portfolio_id=? AND freelancer_id=?');$query->execute([(int)($_GET['id'] ?? 0),$user['freelancerId']]);respond(['ok'=>true]);}
    }

    if ($action === 'saved') {
        $user=currentUser($pdo); if(!$user)respond(['error'=>'Sign in to manage saved items.'],401);
        if($method==='GET'){$query=$pdo->prepare("SELECT s.entity_type AS type,CASE WHEN s.entity_type='project' THEN p.slug ELSE f.slug END AS slug,s.created_at AS createdAt FROM saved_items s LEFT JOIN projects p ON s.entity_type='project' AND p.project_id=s.entity_id LEFT JOIN freelancers f ON s.entity_type='freelancer' AND f.freelancer_id=s.entity_id WHERE s.user_id=? ORDER BY s.created_at DESC");$query->execute([$user['id']]);respond(['data'=>$query->fetchAll()]);}
        $data=body();$type=(string)($data['type'] ?? $_GET['type'] ?? '');$slug=(string)($data['slug'] ?? $_GET['slug'] ?? '');
        if(!in_array($type,['project','freelancer'],true)||$slug==='')respond(['error'=>'A saved item type and slug are required.'],422);
        $sql=$type==='project'?'SELECT project_id FROM projects WHERE slug=?':'SELECT freelancer_id FROM freelancers WHERE slug=?';$query=$pdo->prepare($sql);$query->execute([$slug]);$id=$query->fetchColumn();if(!$id)respond(['error'=>'Saved item was not found.'],404);
        if($method==='DELETE'){$query=$pdo->prepare('DELETE FROM saved_items WHERE user_id=? AND entity_type=? AND entity_id=?');$query->execute([$user['id'],$type,(int)$id]);respond(['ok'=>true]);}
        if($method==='POST'){$query=$pdo->prepare('INSERT IGNORE INTO saved_items (user_id,entity_type,entity_id) VALUES (?,?,?)');$query->execute([$user['id'],$type,(int)$id]);respond(['ok'=>true],201);}
    }

    if ($action === 'invitations') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to manage invitations.'],401);
        if($method==='GET'){
            if($user['role']==='freelancer'){$query=$pdo->prepare('SELECT i.invitation_id AS id,i.status,i.message,i.created_at AS createdAt,p.slug AS projectSlug,p.title AS projectTitle FROM project_invitations i JOIN projects p ON p.project_id=i.project_id WHERE i.freelancer_id=? ORDER BY i.created_at DESC');$query->execute([$user['freelancerId']]);}
            else{$query=$pdo->prepare('SELECT i.invitation_id AS id,i.status,i.message,i.created_at AS createdAt,p.slug AS projectSlug,p.title AS projectTitle,f.slug AS freelancerSlug,u.full_name AS freelancerName FROM project_invitations i JOIN projects p ON p.project_id=i.project_id JOIN freelancers f ON f.freelancer_id=i.freelancer_id JOIN users u ON u.user_id=f.user_id WHERE p.client_id=? ORDER BY i.created_at DESC');$query->execute([$user['clientId']]);}
            respond(['data'=>$query->fetchAll()]);
        }
        if($method==='POST'&&$user['role']==='client'){$data=body();$query=$pdo->prepare('SELECT project_id FROM projects WHERE slug=? AND client_id=?');$query->execute([(string)($data['projectSlug'] ?? ''),$user['clientId']]);$projectId=$query->fetchColumn();$query=$pdo->prepare('SELECT freelancer_id FROM freelancers WHERE slug=?');$query->execute([(string)($data['freelancerSlug'] ?? '')]);$freelancerId=$query->fetchColumn();if(!$projectId||!$freelancerId)respond(['error'=>'Choose a project and freelancer.'],422);$query=$pdo->prepare("INSERT INTO project_invitations (project_id,freelancer_id,message,status) VALUES (?,?,?,'invited') ON DUPLICATE KEY UPDATE message=VALUES(message),status='invited'");$query->execute([(int)$projectId,(int)$freelancerId,trim((string)($data['message'] ?? ''))]);respond(['ok'=>true],201);}
        if($method==='PATCH'&&$user['role']==='freelancer'){$data=body();$status=(string)($data['status'] ?? '');if(!in_array($status,['accepted','declined'],true))respond(['error'=>'Invalid invitation status.'],422);$query=$pdo->prepare('UPDATE project_invitations SET status=? WHERE invitation_id=? AND freelancer_id=?');$query->execute([$status,(int)($data['id'] ?? 0),$user['freelancerId']]);respond(['ok'=>true]);}
    }

    if ($action === 'messages') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to view project messages.'],401);
        if($method==='GET'){$slug=(string)($_GET['project'] ?? '');$query=$pdo->prepare('SELECT p.project_id FROM projects p LEFT JOIN contracts c ON c.project_id=p.project_id LEFT JOIN proposals pr ON pr.project_id=p.project_id WHERE p.slug=? AND (p.client_id=? OR c.freelancer_id=? OR pr.freelancer_id=?) LIMIT 1');$query->execute([$slug,$user['clientId'] ?? 0,$user['freelancerId'] ?? 0,$user['freelancerId'] ?? 0]);$projectId=$query->fetchColumn();if(!$projectId)respond(['error'=>'Project conversation not found.'],404);$query=$pdo->prepare('SELECT m.message_id AS id,m.body,m.sent_at AS sentAt,u.full_name AS senderName,u.user_id AS senderId FROM messages m JOIN users u ON u.user_id=m.sender_user_id WHERE m.project_id=? ORDER BY m.sent_at');$query->execute([(int)$projectId]);respond(['data'=>$query->fetchAll()]);}
        if($method==='POST'){$data=body();$slug=(string)($data['projectSlug'] ?? '');$text=trim((string)($data['body'] ?? ''));$query=$pdo->prepare('SELECT p.project_id FROM projects p LEFT JOIN contracts c ON c.project_id=p.project_id LEFT JOIN proposals pr ON pr.project_id=p.project_id WHERE p.slug=? AND (p.client_id=? OR c.freelancer_id=? OR pr.freelancer_id=?) LIMIT 1');$query->execute([$slug,$user['clientId'] ?? 0,$user['freelancerId'] ?? 0,$user['freelancerId'] ?? 0]);$projectId=$query->fetchColumn();if(!$projectId||$text==='')respond(['error'=>'Project access and a message are required.'],422);$query=$pdo->prepare('INSERT INTO messages (project_id,sender_user_id,body) VALUES (?,?,?)');$query->execute([(int)$projectId,$user['id'],$text]);respond(['ok'=>true,'id'=>(int)$pdo->lastInsertId()],201);}
    }

    if ($action === 'notifications') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to view notifications.'],401);
        if($method==='GET'){$query=$pdo->prepare('SELECT notification_id AS id,title,body,read_at AS readAt,created_at AS createdAt FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100');$query->execute([$user['id']]);respond(['data'=>$query->fetchAll()]);}
        if($method==='PATCH'){$query=$pdo->prepare('UPDATE notifications SET read_at=NOW() WHERE user_id=? AND read_at IS NULL');$query->execute([$user['id']]);respond(['ok'=>true,'updated'=>$query->rowCount()]);}
    }

    if ($action === 'contracts' || $action === 'payments') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to view financial and contract records.'],401);
        if($action==='contracts'&&$method==='GET'){
            if($user['role']==='client'){$query=$pdo->prepare('SELECT c.contract_id AS id,c.status,c.total_amount AS amount,c.started_at AS startedAt,c.completed_at AS completedAt,p.slug AS projectSlug,p.title AS projectTitle,u.full_name AS freelancerName FROM contracts c JOIN projects p ON p.project_id=c.project_id JOIN freelancers f ON f.freelancer_id=c.freelancer_id JOIN users u ON u.user_id=f.user_id WHERE p.client_id=? ORDER BY c.created_at DESC');$query->execute([$user['clientId']]);}
            else{$query=$pdo->prepare('SELECT c.contract_id AS id,c.status,c.total_amount AS amount,c.started_at AS startedAt,c.completed_at AS completedAt,p.slug AS projectSlug,p.title AS projectTitle,u.full_name AS clientName FROM contracts c JOIN projects p ON p.project_id=c.project_id JOIN clients cl ON cl.client_id=p.client_id JOIN users u ON u.user_id=cl.user_id WHERE c.freelancer_id=? ORDER BY c.created_at DESC');$query->execute([$user['freelancerId']]);}
            $rows=$query->fetchAll();foreach($rows as &$row){$row['id']=(int)$row['id'];$row['amount']=(float)$row['amount'];}unset($row);respond(['data'=>$rows]);
        }
        if($action==='payments'&&$method==='GET'){
            $sql='SELECT pay.payment_id AS id,pay.amount,pay.currency,pay.status,pay.provider_reference AS providerReference,pay.created_at AS createdAt,p.slug AS projectSlug,p.title AS projectTitle,ps.title AS milestoneTitle,payer.full_name AS payer,client.full_name AS clientName,client.email AS clientEmail,freelancer.full_name AS freelancerName FROM payments pay JOIN contracts c ON c.contract_id=pay.contract_id JOIN projects p ON p.project_id=c.project_id JOIN clients cl ON cl.client_id=p.client_id JOIN users client ON client.user_id=cl.user_id JOIN freelancers f ON f.freelancer_id=c.freelancer_id JOIN users freelancer ON freelancer.user_id=f.user_id LEFT JOIN users payer ON payer.user_id=pay.payer_user_id LEFT JOIN project_steps ps ON ps.project_step_id=pay.project_step_id';
            if($user['role']==='client'){$sql.=' WHERE p.client_id=?';$params=[$user['clientId']];}
            else{$sql.=' WHERE c.freelancer_id=?';$params=[$user['freelancerId']];}
            if(!empty($_GET['id'])){$sql.=' AND pay.payment_id=?';$params[]=(int)$_GET['id'];}
            $sql.=' ORDER BY pay.created_at DESC';$query=$pdo->prepare($sql);$query->execute($params);$rows=$query->fetchAll();
            foreach($rows as &$row){$row['id']=(int)$row['id'];$row['amount']=(float)$row['amount'];}unset($row);respond(['data'=>$rows]);
        }
    }

    if ($action === 'steps') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to view project milestones.'],401);
        if($method==='GET'){
            $slug=(string)($_GET['project'] ?? '');
            $query=$pdo->prepare('SELECT ps.project_step_id AS id,ps.title,ps.description,ps.status,ps.amount_allocated AS amount,ps.payment_status AS paymentStatus,ps.due_date AS dueDate,ps.submission_notes AS submissionNotes,ps.review_feedback AS reviewFeedback,ps.submitted_at AS submittedAt,ps.reviewed_at AS reviewedAt FROM project_steps ps JOIN projects p ON p.project_id=ps.project_id LEFT JOIN contracts c ON c.project_id=p.project_id WHERE p.slug=? AND (p.client_id=? OR c.freelancer_id=?) ORDER BY ps.due_date,ps.project_step_id');
            $query->execute([$slug,$user['clientId'] ?? 0,$user['freelancerId'] ?? 0]);$rows=$query->fetchAll();
            foreach($rows as &$row){$row['id']=(int)$row['id'];$row['amount']=(float)$row['amount'];}unset($row);respond(['data'=>$rows]);
        }
        if($method==='POST'&&$user['role']==='client'){
            $data=body();$slug=trim((string)($data['projectSlug'] ?? ''));$title=trim((string)($data['title'] ?? ''));$amount=filter_var($data['amount'] ?? null,FILTER_VALIDATE_FLOAT);
            if($title===''||$amount===false||$amount<=0)respond(['error'=>'Milestone title and a positive amount are required.'],422);
            $query=$pdo->prepare('SELECT c.contract_id,c.total_amount,p.project_id FROM contracts c JOIN projects p ON p.project_id=c.project_id WHERE p.slug=? AND p.client_id=? AND c.status="active"');$query->execute([$slug,$user['clientId']]);$contract=$query->fetch();
            if(!$contract)respond(['error'=>'An active contract for this project is required.'],404);
            $query=$pdo->prepare('SELECT COALESCE(SUM(amount_allocated),0) FROM project_steps WHERE project_id=?');$query->execute([(int)$contract['project_id']]);$allocated=(float)$query->fetchColumn();
            if($allocated+(float)$amount>(float)$contract['total_amount'])respond(['error'=>'Milestone amounts cannot exceed the contract total.'],422);
            $dueDate=trim((string)($data['dueDate'] ?? ''));
            if($dueDate!==''&&!preg_match('/^\d{4}-\d{2}-\d{2}$/',$dueDate))respond(['error'=>'Due date must use YYYY-MM-DD.'],422);
            $query=$pdo->prepare('INSERT INTO project_steps (project_id,title,description,amount_allocated,due_date) VALUES (?,?,?,?,?)');$query->execute([(int)$contract['project_id'],$title,trim((string)($data['description'] ?? '')),(float)$amount,$dueDate!==''?$dueDate:null]);
            respond(['ok'=>true,'id'=>(int)$pdo->lastInsertId()],201);
        }
        if($method==='PATCH'){
            $data=body();$slug=trim((string)($data['projectSlug'] ?? ''));$stepId=(int)($data['id'] ?? 0);$operation=(string)($data['operation'] ?? '');$notes=trim((string)($data['notes'] ?? ''));
            if($slug===''||$stepId<1||!in_array($operation,['submit','approve','revise'],true))respond(['error'=>'Provide a project, milestone, and supported operation.'],422);
            if($notes==='')respond(['error'=>'Add submission notes or review feedback.'],422);
            if($operation==='submit'&&$user['role']!=='freelancer')respond(['error'=>'Only the assigned freelancer can submit milestone work.'],403);
            if(in_array($operation,['approve','revise'],true)&&$user['role']!=='client')respond(['error'=>'Only the project client can review submitted milestone work.'],403);
            $query=$pdo->prepare('SELECT ps.project_step_id AS id,ps.project_id AS projectId,ps.status FROM project_steps ps JOIN projects p ON p.project_id=ps.project_id JOIN contracts c ON c.project_id=p.project_id WHERE p.slug=? AND ps.project_step_id=? AND c.status="active" AND ((?="client" AND p.client_id=?) OR (?="freelancer" AND c.freelancer_id=?))');
            $query->execute([$slug,$stepId,$user['role'],$user['clientId'] ?? 0,$user['role'],$user['freelancerId'] ?? 0]);$step=$query->fetch();
            if(!$step)respond(['error'=>'Active contract milestone not found for this account.'],404);
            if($operation==='submit'){
                if(!in_array($step['status'],['notStarted','inProgress','revisionRequested'],true))respond(['error'=>'Only milestones not yet submitted or awaiting revisions can be submitted.'],409);
                $query=$pdo->prepare('UPDATE project_steps SET status="submitted",submission_notes=?,submitted_at=NOW(),review_feedback=NULL,reviewed_at=NULL WHERE project_step_id=?');$query->execute([$notes,$stepId]);
            }else{
                if($step['status']!=='submitted')respond(['error'=>'Only submitted milestones can be reviewed.'],409);
                $nextStatus=$operation==='approve'?'completed':'revisionRequested';
                $query=$pdo->prepare('UPDATE project_steps SET status=?,review_feedback=?,reviewed_at=NOW() WHERE project_step_id=?');$query->execute([$nextStatus,$notes,$stepId]);
                if($operation==='approve'){$query=$pdo->prepare('SELECT COUNT(*),SUM(status="completed") FROM project_steps WHERE project_id=?');$query->execute([(int)$step['projectId']]);[$totalSteps,$completedSteps]=$query->fetch(PDO::FETCH_NUM);if((int)$totalSteps>0&&(int)$totalSteps===(int)$completedSteps){$query=$pdo->prepare('UPDATE contracts SET status="completed",completed_at=CURDATE() WHERE project_id=? AND status="active"');$query->execute([(int)$step['projectId']]);}}
            }
            respond(['ok'=>true,'status'=>$operation==='submit'?'submitted':($operation==='approve'?'completed':'revisionRequested'),'paymentProcessed'=>false]);
        }
        respond(['error'=>'Unsupported milestone operation.'],405);
    }

    if ($action === 'reviews') {
        $user=currentUser($pdo);if(!$user)respond(['error'=>'Sign in to view or submit a review.'],401);
        if($method==='GET'){
            $slug=trim((string)($_GET['project'] ?? ''));
            $query=$pdo->prepare('SELECT r.review_id AS id,r.rating,r.comment,r.created_at AS createdAt,reviewer.full_name AS reviewerName,reviewee.full_name AS revieweeName,p.slug AS projectSlug,p.title AS projectTitle FROM reviews r JOIN contracts c ON c.contract_id=r.contract_id JOIN projects p ON p.project_id=c.project_id JOIN users reviewer ON reviewer.user_id=r.reviewer_user_id JOIN users reviewee ON reviewee.user_id=r.reviewee_user_id WHERE p.slug=? AND (p.client_id=? OR c.freelancer_id=?) ORDER BY r.created_at DESC');
            $query->execute([$slug,$user['clientId'] ?? 0,$user['freelancerId'] ?? 0]);respond(['data'=>$query->fetchAll()]);
        }
        if($method==='POST'){
            $data=body();$contractId=(int)($data['contractId'] ?? 0);$rating=filter_var($data['rating'] ?? null,FILTER_VALIDATE_INT);$comment=trim((string)($data['comment'] ?? ''));
            if($contractId<1||$rating===false||$rating<1||$rating>5||$comment==='')respond(['error'=>'A completed contract, rating from 1 to 5, and written review are required.'],422);
            $query=$pdo->prepare('SELECT c.contract_id,p.client_id,cl.user_id AS clientUserId,f.user_id AS freelancerUserId,c.freelancer_id,c.status FROM contracts c JOIN projects p ON p.project_id=c.project_id JOIN clients cl ON cl.client_id=p.client_id JOIN freelancers f ON f.freelancer_id=c.freelancer_id WHERE c.contract_id=?');$query->execute([$contractId]);$contract=$query->fetch();
            if(!$contract||$contract['status']!=='completed')respond(['error'=>'Reviews are available only after all contract milestones are completed.'],409);
            if($user['role']==='client'&&(int)$contract['client_id']===(int)$user['clientId'])$reviewee=(int)$contract['freelancerUserId'];
            elseif($user['role']==='freelancer'&&(int)$contract['freelancer_id']===(int)$user['freelancerId'])$reviewee=(int)$contract['clientUserId'];
            else respond(['error'=>'You are not a participant in this contract.'],403);
            $query=$pdo->prepare('SELECT 1 FROM reviews WHERE contract_id=? AND reviewer_user_id=?');$query->execute([$contractId,$user['id']]);if($query->fetchColumn())respond(['error'=>'You have already reviewed this contract.'],409);
            $query=$pdo->prepare('INSERT INTO reviews (contract_id,reviewer_user_id,reviewee_user_id,rating,comment) VALUES (?,?,?,?,?)');$query->execute([$contractId,$user['id'],$reviewee,$rating,$comment]);respond(['ok'=>true,'id'=>(int)$pdo->lastInsertId()],201);
        }
        respond(['error'=>'Unsupported reviews operation.'],405);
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

    if ($method === 'POST' && $action === 'password') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Sign in to change your password.'],401);
        $data = body();
        $current = (string)($data['currentPassword'] ?? '');
        $next = (string)($data['newPassword'] ?? '');
        if (strlen($next) < 12) respond(['error' => 'Use a new password with at least 12 characters.'],422);
        $query = $pdo->prepare('SELECT password_hash FROM users WHERE user_id=?');
        $query->execute([$user['id']]);
        $hash = $query->fetchColumn();
        if (!$hash || !password_verify($current, (string)$hash)) respond(['error' => 'Current password is incorrect.'],401);
        $query = $pdo->prepare('UPDATE users SET password_hash=? WHERE user_id=?');
        $query->execute([password_hash($next, PASSWORD_DEFAULT), $user['id']]);
        $pdo->prepare('DELETE FROM auth_tokens WHERE user_id=?')->execute([$user['id']]);
        respond(issueSession($pdo, $user['id']));
    }

    if ($method === 'POST' && $action === 'contact') {
        $data = body();
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $category = trim((string)($data['category'] ?? 'project'));
        $subject = trim((string)($data['subject'] ?? ''));
        $message = trim((string)($data['message'] ?? ''));
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $subject === '' || $message === '') respond(['error' => 'Provide your name, a valid email, a subject, and a message.'],422);
        $user = currentUser($pdo);
        $query = $pdo->prepare('INSERT INTO contact_inquiries (user_id,name,email,category,subject,message) VALUES (?,?,?,?,?,?)');
        $query->execute([$user['id'] ?? null, $name, $email, $category, $subject, $message]);
        respond(['ok' => true, 'id' => (int)$pdo->lastInsertId()],201);
    }

    if ($method === 'POST' && $action === 'logout') {
        $header = authorizationHeader();
        if (preg_match('/^Bearer\s+(.+)$/i',$header,$matches)) {
            $query = $pdo->prepare('DELETE FROM auth_tokens WHERE token_hash=?');
            $query->execute([hash('sha256',trim($matches[1]))]);
        }
        respond(['ok' => true]);
    }

    if ($method === 'GET' && $action === 'proposals') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Sign in to view proposals.'],401);
        if ($user['role'] === 'client') {
            $sql = 'SELECT pr.proposal_id AS id,pr.status,pr.cover_letter AS coverLetter,pr.proposed_amount AS amount,pr.estimated_days AS estimatedDays,pr.created_at AS createdAt,p.project_id AS projectId,p.slug AS projectSlug,p.title AS projectTitle,f.freelancer_id AS freelancerId,f.slug AS freelancerSlug,f.headline AS freelancerRole,f.hourly_rate AS hourlyRate,f.rating,f.reviews_count AS reviews,u.full_name AS freelancerName FROM proposals pr JOIN projects p ON p.project_id=pr.project_id JOIN freelancers f ON f.freelancer_id=pr.freelancer_id JOIN users u ON u.user_id=f.user_id WHERE p.client_id=?';
            $params = [$user['clientId']];
        } else {
            $sql = 'SELECT pr.proposal_id AS id,pr.status,pr.cover_letter AS coverLetter,pr.proposed_amount AS amount,pr.estimated_days AS estimatedDays,pr.created_at AS createdAt,p.project_id AS projectId,p.slug AS projectSlug,p.title AS projectTitle FROM proposals pr JOIN projects p ON p.project_id=pr.project_id WHERE pr.freelancer_id=?';
            $params = [$user['freelancerId']];
        }
        if (!empty($_GET['project'])) { $sql .= ' AND p.slug=?'; $params[] = $_GET['project']; }
        $sql .= ' ORDER BY pr.created_at DESC';
        $query = $pdo->prepare($sql); $query->execute($params);
        $rows = $query->fetchAll();
        foreach ($rows as &$row) { $row['id']=(int)$row['id']; $row['projectId']=(int)$row['projectId']; $row['amount']=(float)$row['amount']; $row['estimatedDays']=(int)$row['estimatedDays']; }
        unset($row); respond(['data'=>$rows]);
    }

    if ($method === 'POST' && $action === 'proposals') {
        $user = currentUser($pdo);
        if (!$user || $user['role'] !== 'freelancer' || !$user['freelancerId']) respond(['error' => 'Sign in as a freelancer to submit a proposal.'],401);
        $data=body(); $slug=trim((string)($data['projectSlug'] ?? ''));
        $amount=filter_var(preg_replace('/[^0-9.]/','',(string)($data['amount'] ?? '')),FILTER_VALIDATE_FLOAT);
        $days=max(1,min(365,(int)($data['estimatedDays'] ?? 0))); $letter=trim((string)($data['coverLetter'] ?? ''));
        if (!$slug || !$letter || $amount===false || $amount<=0) respond(['error'=>'Project, cover letter, and a positive bid are required.'],422);
        $query=$pdo->prepare("SELECT project_id FROM projects WHERE slug=? AND status='open'"); $query->execute([$slug]); $projectId=$query->fetchColumn();
        if (!$projectId) respond(['error'=>'This project is no longer accepting proposals.'],404);
        try {
            $query=$pdo->prepare('INSERT INTO proposals (project_id,freelancer_id,cover_letter,proposed_amount,estimated_days) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE cover_letter=VALUES(cover_letter),proposed_amount=VALUES(proposed_amount),estimated_days=VALUES(estimated_days),status=IF(status="rejected","submitted",status)');
            $query->execute([(int)$projectId,$user['freelancerId'],$letter,$amount,$days]);
            respond(['ok'=>true,'id'=>(int)$pdo->lastInsertId(),'projectSlug'=>$slug],201);
        } catch (PDOException $error) { throw $error; }
    }

    if ($method === 'PATCH' && $action === 'proposals') {
        $user=currentUser($pdo); if (!$user) respond(['error'=>'Sign in to update a proposal.'],401);
        $data=body(); $id=(int)($data['id'] ?? 0);if(!$id)respond(['error'=>'Proposal ID is required.'],422);
        if($user['role']==='freelancer'){
            $query=$pdo->prepare('SELECT pr.proposal_id,pr.status FROM proposals pr WHERE pr.proposal_id=? AND pr.freelancer_id=?');$query->execute([$id,$user['freelancerId']]);$proposal=$query->fetch();if(!$proposal)respond(['error'=>'Proposal not found.'],404);
            if(!in_array($proposal['status'],['submitted','shortlisted'],true))respond(['error'=>'Only pending proposals can be edited.'],409);
            $letter=trim((string)($data['coverLetter'] ?? ''));$amount=filter_var(preg_replace('/[^0-9.]/','',(string)($data['amount'] ?? '')),FILTER_VALIDATE_FLOAT);$days=(int)($data['estimatedDays'] ?? 0);
            if($letter===''||$amount===false||$amount<=0||$days<1||$days>365)respond(['error'=>'Provide a cover letter, positive amount, and delivery estimate from 1 to 365 days.'],422);
            $query=$pdo->prepare('UPDATE proposals SET cover_letter=?,proposed_amount=?,estimated_days=? WHERE proposal_id=? AND freelancer_id=?');$query->execute([$letter,$amount,$days,$id,$user['freelancerId']]);respond(['ok'=>true,'id'=>$id]);
        }
        if($user['role']!=='client')respond(['error'=>'Client access is required.'],403);
        $status=(string)($data['status'] ?? '');if(!in_array($status,['shortlisted','accepted','rejected'],true))respond(['error'=>'Invalid proposal update.'],422);
        $query=$pdo->prepare('SELECT pr.project_id,pr.proposed_amount,pr.freelancer_id FROM proposals pr JOIN projects p ON p.project_id=pr.project_id WHERE pr.proposal_id=? AND p.client_id=?');
        $query->execute([$id,$user['clientId']]); $proposal=$query->fetch(); if (!$proposal) respond(['error'=>'Proposal not found.'],404);
        $pdo->beginTransaction();
        try {
            $query=$pdo->prepare('UPDATE proposals SET status=? WHERE proposal_id=?'); $query->execute([$status,$id]);
            if ($status==='accepted') {
                $query=$pdo->prepare("UPDATE projects SET status='inProgress' WHERE project_id=?"); $query->execute([(int)$proposal['project_id']]);
                $query=$pdo->prepare("INSERT INTO contracts (project_id,freelancer_id,total_amount,status,started_at) VALUES (?,?,?,'active',CURDATE()) ON DUPLICATE KEY UPDATE freelancer_id=VALUES(freelancer_id),total_amount=VALUES(total_amount),status='active'");
                $query->execute([(int)$proposal['project_id'],(int)$proposal['freelancer_id'],(float)$proposal['proposed_amount']]);
            }
            $pdo->commit(); respond(['ok'=>true,'status'=>$status]);
        } catch (Throwable $error) { $pdo->rollBack(); throw $error; }
    }

    if ($method === 'POST' && $action === 'projects') {
        $user = currentUser($pdo);
        if (!$user) respond(['error' => 'Sign in to post a project.'],401);
        if ($user['role'] !== 'client' || !$user['clientId']) respond(['error' => 'Only client accounts can post projects.'],403);
        $data = body();
        $existingSlug = trim((string)($data['slug'] ?? ''));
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
        if ($existingSlug !== '') {
            $query=$pdo->prepare('SELECT project_id FROM projects WHERE slug=? AND client_id=?');$query->execute([$existingSlug,$user['clientId']]);$projectId=(int)$query->fetchColumn();
            if(!$projectId)respond(['error'=>'Project not found or you do not own it.'],404);
            $query=$pdo->prepare("UPDATE projects SET title=?,category_id=?,description=?,min_budget=?,max_budget=?,duration_days=? WHERE project_id=?");$query->execute([$title,(int)$categoryId,$description,$min,$max,$days,$projectId]);$slug=$existingSlug;
            $pdo->prepare('DELETE FROM project_requirement_skills WHERE project_id=?')->execute([$projectId]);
        } else {
            $slug = substr(slugify($title),0,125) . '-' . bin2hex(random_bytes(3));
            $query = $pdo->prepare("INSERT INTO projects (client_id,slug,title,category_id,work_place,description,min_budget,max_budget,duration_days,status,proposal_deadline) VALUES (?,?,?,?,'remote',?,?,?,?,'open',DATE_ADD(CURDATE(),INTERVAL 30 DAY))");
            $query->execute([$user['clientId'],$slug,$title,(int)$categoryId,$description,$min,$max,$days]);
            $projectId = (int)$pdo->lastInsertId();
        }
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