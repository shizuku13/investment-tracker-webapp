<?php
/**
 * FinanceTrackerFF — Створення нового повідомлення (Create)
 *
 * Частина CRUD-операцій (ЛР12).
 * Обробляє POST-форму: валідує дані → зберігає в MySQL → перенаправляє.
 *
 * Валідація:
 *   - username — не може бути порожнім
 *   - email — перевіряється через filter_var(FILTER_VALIDATE_EMAIL)
 *   - msg — мінімум 10 символів (mb_strlen для коректної роботи з UTF-8)
 *
 * Безпека:
 *   - PDO prepared statements (захист від SQL-ін'єкцій)
 *   - htmlspecialchars() при виведенні (захист від XSS)
 */
require_once __DIR__ . '/api/db.php';
include 'includes/header.php';

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $msg = trim($_POST['msg'] ?? '');

    if ($username === '') {
        $errors[] = "Вкажіть ім'я";
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Некоректний email";
    }

    $msgLength = function_exists('mb_strlen') ? mb_strlen($msg) : strlen($msg);
    if ($msgLength < 10) {
        $errors[] = "Повідомлення має містити мінімум 10 символів";
    }

    if (empty($errors)) {
        $sql = "INSERT INTO form (username, email, msg, created_at) VALUES (?, ?, ?, NOW())";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$username, $email, $msg]);

        header("Location: messages.php");
        exit;
    }
}
?>
<link rel="stylesheet" href="assets/css/messages.css">

<div class="container-sm">
    <a href="messages.php" class="back-link">← Скасувати</a>
    <h2 class="messages-title">Додати повідомлення</h2>
    
    <?php foreach ($errors as $error): ?>
        <p class="msg-error"><?php echo $error; ?></p>
    <?php endforeach; ?>

    <form method="POST">
        <div class="form-group">
            <input type="text" name="username" placeholder="Ім'я" value="<?php echo htmlspecialchars($_POST['username'] ?? ''); ?>">
        </div>
        <div class="form-group">
            <input type="email" name="email" placeholder="Email" value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>">
        </div>
        <div class="form-group">
            <textarea name="msg" placeholder="Повідомлення" rows="5"><?php echo htmlspecialchars($_POST['msg'] ?? ''); ?></textarea>
        </div>
        <button type="submit" class="btn-submit-create">Зберегти</button>
    </form>
</div>

<?php include 'includes/footer.php'; ?>
