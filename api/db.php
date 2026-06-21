<?php
/**
 * FinanceTrackerFF — Підключення до бази даних MySQL
 *
 * Використовує PDO (PHP Data Objects) для безпечного з'єднання.
 * PDO обрано замість mysqli, оскільки:
 *   - підтримує підготовлені запити (захист від SQL-ін'єкцій)
 *   - автоматично кидає винятки при помилках (ERRMODE_EXCEPTION)
 *   - є кросплатформеним (MySQL, PostgreSQL, SQLite тощо)
 *
 * Цей файл підключається через require_once у КОЖНОМУ API-ендпоінті.
 * CORS-заголовки налаштовано тут централізовано для всіх API-запитів.
 */

// --- CORS-заголовки для кросдоменних запитів (fetch із JS) ---
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// --- Обробка preflight OPTIONS-запиту (Firefox/Zen відправляє перед POST із JSON) ---
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

// --- Параметри з'єднання з MySQL (MAMP) ---
$host = 'localhost';
$dbname = 'user_info';       // Назва бази даних
$username = 'root';           // Логін MySQL
$password = 'root';           // Пароль MySQL

// --- DSN (Data Source Name) — рядок підключення ---
$dsn = "mysql:host=$host;dbname=$dbname;charset=utf8";

// --- Створення PDO-об'єкта з обробкою помилок ---
try {
  $pdo = new PDO($dsn, $username, $password);
  // ERRMODE_EXCEPTION — кидає виняток при SQL-помилці замість тихого провалу
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
  // Якщо з'єднання не вдалось — виводимо повідомлення та зупиняємо скрипт
  die('Database connection failed: ' . $e->getMessage());
}
