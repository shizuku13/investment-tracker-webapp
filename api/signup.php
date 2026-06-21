<?php
session_start();
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'errors' => ['Method not allowed. Use POST.']]);
    exit;
}

require_once __DIR__ . '/db.php';

// Получаем данные из JSON-тела запроса
$input = json_decode(file_get_contents('php://input'), true);

$name     = trim($input['name'] ?? '');
$email    = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

$errors = [];

// Валидация
if ($name === '') {
    $errors[] = 'Please enter your name.';
} elseif (mb_strlen($name) > 32) {
    $errors[] = 'Name must be 32 characters or less.';
}

if ($email === '') {
    $errors[] = 'Please enter your email.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email.';
} elseif (strlen($email) > 255) {
    $errors[] = 'Email must be 255 characters or less.';
}

if ($password === '') {
    $errors[] = 'Please enter a password.';
} elseif (strlen($password) < 8) {
    $errors[] = 'Password must be at least 8 characters.';
}

if (!empty($errors)) {
    echo json_encode(['status' => 'error', 'errors' => $errors]);
    exit;
}

// Проверяем, не занят ли email
$stmt = $pdo->prepare('SELECT id FROM user_data WHERE email = :email');
$stmt->execute([':email' => $email]);

if ($stmt->fetch()) {
    echo json_encode(['status' => 'error', 'errors' => ['This email is already registered.']]);
    exit;
}

// Хешируем пароль
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Вставляем пользователя
$stmt = $pdo->prepare('INSERT INTO user_data (username, email, password, created_at) VALUES (:u, :e, :p, NOW())');

if ($stmt->execute([':u' => $name, ':e' => $email, ':p' => $passwordHash])) {
    $userId = $pdo->lastInsertId();
    // Автоматически входим после регистрации
    $_SESSION['user_id'] = $userId;
    $_SESSION['username'] = $name;
    $_SESSION['email'] = $email;
    
    $_SESSION['user'] = [
        'id'       => $userId,
        'username' => $name,
        'email'    => $email
    ];

    echo json_encode([
        'status'  => 'success',
        'message' => 'Registration successful!',
        'user'    => $_SESSION['user']
    ]);
} else {
    echo json_encode(['status' => 'error', 'errors' => ['Registration failed. Please try again.']]);
}
exit;
