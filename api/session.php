<?php
/**
 * FinanceTrackerFF — Перевірка сесії (Session Check)
 *
 * Цей ендпоінт перевіряє, чи авторизований поточний користувач.
 * Використовується на КОЖНІЙ сторінці через header-auth.js для:
 *   - Динамічної зміни кнопок у хедері (Log in → Profile)
 *   - Отримання user.id для ізольованого localStorage
 *
 * Повертає JSON: { logged_in: true/false, user: {...} }
 */
session_start();
header('Content-Type: application/json; charset=UTF-8');

// --- Перевіряємо наявність масиву $_SESSION['user'] ---
// Цей масив створюється в login.php та signup.php при успішній авторизації
if (isset($_SESSION['user'])) {
    echo json_encode([
        'logged_in' => true,
        'user' => $_SESSION['user']  // { id, username, email }
    ]);
} else {
    echo json_encode([
        'logged_in' => false
    ]);
}
