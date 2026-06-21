<?php
/**
 * FinanceTrackerFF — Вихід із сесії (Logout)
 *
 * Повністю знищує PHP-сесію:
 *   1. Очищає масив $_SESSION
 *   2. Видаляє cookie сесії з браузера
 *   3. Знищує сесію на сервері
 */
session_start();
header('Content-Type: application/json; charset=UTF-8');

// --- Крок 1: Очищення всіх даних сесії ---
$_SESSION = [];

// --- Крок 2: Видалення cookie сесії (якщо використовуються cookie) ---
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),           // Назва cookie (PHPSESSID)
        '',                       // Порожнє значення
        time() - 42000,           // Час у минулому = видалення
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

// --- Крок 3: Знищення сесії на сервері ---
session_destroy();

echo json_encode([
    'status'  => 'success',
    'message' => 'Logged out successfully.'
]);
