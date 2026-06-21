<?php
/**
 * FinanceTrackerFF — Видалення повідомлення (Delete)
 *
 * Частина CRUD-операцій (ЛР12).
 * Приймає id через GET-параметр, валідує його та видаляє запис із таблиці `form`.
 * Після видалення перенаправляє на список повідомлень.
 *
 * Захист:
 *   - ctype_digit() — перевіряє, що id містить лише цифри (захист від SQL-ін'єкцій)
 *   - PDO prepared statement — безпечне виконання DELETE-запиту
 *   - Підтвердження через JavaScript confirm() на сторінці messages.php
 */
require_once __DIR__ . '/api/db.php';

// --- Отримання id з GET-параметра ---
$id = $_GET['id'] ?? null;

// --- Валідація: id має бути числом ---
if (!$id || !ctype_digit($id)) {
  header("Location: messages.php");
  exit;
}

// --- Видалення запису через prepared statement ---
$stmt = $pdo->prepare("DELETE FROM form WHERE id = ?");
$stmt->execute([$id]);

// --- Перенаправлення назад на список повідомлень ---
header("Location: messages.php");
exit;
