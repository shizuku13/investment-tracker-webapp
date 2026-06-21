<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'status' => 'error',
        'errors' => ['Method not allowed. Use POST.']
    ]);
    exit;
}

require_once __DIR__ . '/db.php';

// Получаем данные из JSON-тела запроса
$input = json_decode(file_get_contents('php://input'), true);

$name    = trim($input['name'] ?? '');
$email   = trim($input['email'] ?? '');
$message = trim($input['message'] ?? '');

$errors = [];



if (strlen($name) > 32) {
    $errors[] = "Please enter a name with 32 characters or less.";
}


$messageLength = function_exists('mb_strlen') ? mb_strlen($message) : strlen($message);
if ($messageLength < 10) {
    $errors[] = "Message must be at least 10 characters.";
}

if (!empty($errors)) {
    echo json_encode([
        'status' => 'error',
        'errors' => $errors
    ]);
    exit;
}

// Сохраняем в таблицу form
$stmt = $pdo->prepare('INSERT INTO form (username, email, msg, created_at) VALUES (:username, :email, :msg, NOW())');

if ($stmt->execute([':username' => $name, ':email' => $email, ':msg' => $message])) {
    echo json_encode([
        'status'  => 'success',
        'message' => 'Your message has been received successfully.'
    ]);
} else {
    echo json_encode([
        'status' => 'error',
        'errors' => ['Failed to save message. Please try again.']
    ]);
}

$stmt = null;
$pdo = null;
