<?php
/**
 * FinanceTrackerFF — Авторизація користувача (Login)
 *
 * Обробляє POST-запит із JSON-тілом: { email, password }
 * 1. Валідує вхідні дані (email, пароль)
 * 2. Шукає користувача в БД за email
 * 3. Перевіряє пароль через password_verify() (порівнює з bcrypt-хешем)
 * 4. Створює PHP-сесію для авторизованого користувача
 * 5. Повертає JSON-відповідь із даними користувача
 */
session_start();
header('Content-Type: application/json; charset=UTF-8');

// --- Дозволяємо тільки POST-запити ---
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'errors' => ['Method not allowed. Use POST.']]);
    exit;
}

// --- Підключення до БД (PDO, CORS — вже налаштовані в db.php) ---
require_once __DIR__ . '/db.php';

// --- Отримання даних із JSON-тіла запиту ---
$input = json_decode(file_get_contents('php://input'), true);

$email    = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

// --- Серверна валідація ---
$errors = [];

if ($email === '') {
    $errors[] = 'Please enter your email.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email.';
}

if ($password === '') {
    $errors[] = 'Please enter your password.';
}

if (!empty($errors)) {
    echo json_encode(['status' => 'error', 'errors' => $errors]);
    exit;
}

// --- Пошук користувача за email (prepared statement — захист від SQL-ін'єкцій) ---
$stmt = $pdo->prepare('SELECT id, username, email, password FROM user_data WHERE email = :email');
$stmt->execute([':email' => $email]);
$result = $stmt->fetch(PDO::FETCH_ASSOC);

if ($result) {
    // --- Перевірка пароля через bcrypt ---
    // password_verify() порівнює введений пароль із хешем у БД
    if (password_verify($password, $result['password'])) {
        // --- Збереження даних у сесію ---
        // $_SESSION['user'] — масив, який перевіряється в session.php
        $_SESSION['user_id'] = $result['id'];
        $_SESSION['username'] = $result['username'];
        $_SESSION['email'] = $result['email'];
        
        $_SESSION['user'] = [
            'id' => $result['id'],
            'username' => $result['username'],
            'email' => $result['email']
        ];

        // --- Відповідь успішної авторизації ---
        echo json_encode([
            'status' => 'success',
            'message' => 'Login successful',
            'user' => [
                'id' => $result['id'],
                'username' => $result['username'],
                'email' => $result['email']
            ]
        ]);
        exit;
    } else {
        $errors[] = 'Invalid password.';
    }
} else {
    $errors[] = 'No account found with that email.';
}

// --- Відповідь з помилками ---
echo json_encode(['status' => 'error', 'errors' => $errors]);
exit;
