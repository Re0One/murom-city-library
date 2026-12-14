<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function json_input(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function respond(array $payload, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

try {
    $pdo = mivlgu_pdo();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = $_GET['action'] ?? '';

    if ($method === 'GET') {
        $sections = $pdo->query('SELECT * FROM sections ORDER BY id ASC')->fetchAll(PDO::FETCH_ASSOC);
        $books = $pdo->query('SELECT * FROM books ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
        $news = $pdo->query('SELECT * FROM news ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
        $users = $pdo->query('SELECT id, login, role FROM users ORDER BY id ASC')->fetchAll(PDO::FETCH_ASSOC);

        respond([
            'ok' => true,
            'sections' => $sections,
            'books' => $books,
            'news' => $news,
            'users' => $users
        ]);
    }

    if ($method === 'POST') {
        $data = json_input();

        if ($action === 'login') {
            $login = trim((string) ($data['login'] ?? ''));
            $password = trim((string) ($data['password'] ?? ''));

            $stmt = $pdo->prepare('SELECT id, login, role FROM users WHERE login = :login AND password = :password');
            $stmt->execute([':login' => $login, ':password' => $password]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$user) {
                respond(['ok' => false, 'error' => 'Неверный логин или пароль'], 401);
            }
            respond(['ok' => true, 'user' => $user]);
        }

        if ($action === 'register') {
            $login = trim((string) ($data['login'] ?? ''));
            $password = trim((string) ($data['password'] ?? ''));

            if ($login === '' || $password === '') {
                respond(['ok' => false, 'error' => 'Введите логин и пароль'], 422);
            }

            $check = $pdo->prepare('SELECT id FROM users WHERE login = :login');
            $check->execute([':login' => $login]);
            if ($check->fetch(PDO::FETCH_ASSOC)) {
                respond(['ok' => false, 'error' => 'Пользователь с таким логином уже существует'], 409);
            }

            $stmt = $pdo->prepare('INSERT INTO users (login, password, role) VALUES (:login, :password, "user")');
            $stmt->execute([':login' => $login, ':password' => $password]);

            respond([
                'ok' => true,
                'user' => [
                    'id' => (int) $pdo->lastInsertId(),
                    'login' => $login,
                    'role' => 'user'
                ]
            ], 201);
        }

        if ($action === 'add_book') {
            $title = trim((string) ($data['title'] ?? ''));
            $author = trim((string) ($data['author'] ?? ''));
            $description = trim((string) ($data['description'] ?? ''));
            $imageUrl = trim((string) ($data['image_url'] ?? ''));
            $sectionId = (int) ($data['section_id'] ?? 1);

            if ($title === '' || $author === '') {
                respond(['ok' => false, 'error' => 'Заполните название и автора'], 422);
            }
            if ($imageUrl === '') {
                $imageUrl = '/images/default.jpg';
            }

            $stmt = $pdo->prepare(
                'INSERT INTO books (section_id, title, author, description, image_url, is_available, reserved_by) 
                 VALUES (:section_id, :title, :author, :description, :image_url, 1, "")'
            );
            $stmt->execute([
                ':section_id' => $sectionId,
                ':title' => $title,
                ':author' => $author,
                ':description' => $description,
                ':image_url' => $imageUrl
            ]);
            respond(['ok' => true, 'id' => (int) $pdo->lastInsertId()], 201);
        }

        if ($action === 'add_news') {
            $title = trim((string) ($data['title'] ?? ''));
            $content = trim((string) ($data['content'] ?? ''));

            if ($title === '' || $content === '') {
                respond(['ok' => false, 'error' => 'Заполните заголовок и текст новости'], 422);
            }

            $stmt = $pdo->prepare('INSERT INTO news (title, content, created_at) VALUES (:title, :content, :created_at)');
            $stmt->execute([
                ':title' => $title,
                ':content' => $content,
                ':created_at' => date('Y-m-d')
            ]);
            respond(['ok' => true], 201);
        }
    }

    if ($method === 'PUT') {
        $data = json_input();
        $id = (int) ($data['id'] ?? 0);

        if ($id <= 0) {
            respond(['ok' => false, 'error' => 'Не указан ID записи'], 422);
        }

        if ($action === 'edit_book') {
            $isAvailable = (int) ($data['is_available'] ?? 1);
            $stmt = $pdo->prepare(
                'UPDATE books SET title = :title, author = :author, description = :description, 
                 image_url = :image_url, section_id = :section_id, is_available = :is_available,
                 reserved_by = CASE WHEN :is_available = 1 THEN "" ELSE reserved_by END
                 WHERE id = :id'
            );
            $stmt->execute([
                ':title' => trim((string) ($data['title'] ?? '')),
                ':author' => trim((string) ($data['author'] ?? '')),
                ':description' => trim((string) ($data['description'] ?? '')),
                ':image_url' => trim((string) ($data['image_url'] ?? '')),
                ':section_id' => (int) ($data['section_id'] ?? 1),
                ':is_available' => $isAvailable,
                ':id' => $id
            ]);
            respond(['ok' => true]);
        }

        if ($action === 'toggle_book') {
            $userLogin = trim((string) ($data['user_login'] ?? ''));
            $stmt = $pdo->prepare('SELECT is_available, reserved_by FROM books WHERE id = :id');
            $stmt->execute([':id' => $id]);
            $book = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$book) {
                respond(['ok' => false, 'error' => 'Книга не найдена'], 404);
            }

            if ((int) $book['is_available'] === 1) {
                $upd = $pdo->prepare('UPDATE books SET is_available = 0, reserved_by = :login WHERE id = :id');
                $upd->execute([':login' => $userLogin, ':id' => $id]);
            } else {
                if ($book['reserved_by'] !== '' && $book['reserved_by'] !== $userLogin) {
                    respond(['ok' => false, 'error' => 'Эту книгу забронировал другой читатель'], 403);
                }
                $upd = $pdo->prepare('UPDATE books SET is_available = 1, reserved_by = "" WHERE id = :id');
                $upd->execute([':id' => $id]);
            }
            respond(['ok' => true]);
        }
    }

    if ($method === 'DELETE') {
        $id = (int) ($_GET['id'] ?? 0);
        if ($id <= 0) {
            respond(['ok' => false, 'error' => 'Не указан ID'], 422);
        }

        if ($action === 'delete_book') {
            $stmt = $pdo->prepare('DELETE FROM books WHERE id = :id');
            $stmt->execute([':id' => $id]);
            respond(['ok' => true]);
        }

        if ($action === 'delete_news') {
            $stmt = $pdo->prepare('DELETE FROM news WHERE id = :id');
            $stmt->execute([':id' => $id]);
            respond(['ok' => true]);
        }

        if ($action === 'delete_user') {
            $stmt = $pdo->prepare('SELECT login, role FROM users WHERE id = :id');
            $stmt->execute([':id' => $id]);
            $targetUser = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$targetUser) {
                respond(['ok' => false, 'error' => 'Пользователь не найден'], 404);
            }
            if ($targetUser['role'] === 'admin') {
                respond(['ok' => false, 'error' => 'Нельзя удалить администратора'], 403);
            }

            $release = $pdo->prepare('UPDATE books SET is_available = 1, reserved_by = "" WHERE reserved_by = :login');
            $release->execute([':login' => $targetUser['login']]);

            $del = $pdo->prepare('DELETE FROM users WHERE id = :id');
            $del->execute([':id' => $id]);
            respond(['ok' => true]);
        }
    }

    respond(['ok' => false, 'error' => 'Неизвестный запрос'], 400);
} catch (Throwable $e) {
    respond(['ok' => false, 'error' => $e->getMessage()], 500);
}