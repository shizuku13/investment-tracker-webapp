<?php
/**
 * FinanceTrackerFF — Редагування повідомлення (Update)
 *
 * Частина CRUD-операцій (ЛР12).
 * 1. Отримує id запису з GET-параметра
 * 2. Завантажує існуючий запис із БД (SELECT)
 * 3. При POST — валідує нові дані → оновлює запис (UPDATE)
 * 4. Перенаправляє на список повідомлень
 *
 * Змінні форми (username, email, msg) відповідають стовпцям таблиці `form`.
 */
require_once __DIR__ . '/api/db.php';
include 'includes/header.php';

$id = $_GET['id'] ?? null;

if (!$id) {
    die('<div class="container-sm"><p>ID не передано</p><a href="messages.php">← Назад</a></div>');
}

$stmt = $pdo->prepare("SELECT * FROM form WHERE id = ?");
$stmt->execute([$id]);
$messageData = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$messageData) {
    die('<div class="container-sm"><p>Запис не знайдено</p><a href="messages.php">← Назад</a></div>');
}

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
        $sql = "UPDATE form SET username = ?, email = ?, msg = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$username, $email, $msg, $id]);

        header("Location: messages.php");
        exit;
    }
}
?>
<link rel="stylesheet" href="assets/css/messages.css">

<div class="container-sm">
    <a href="messages.php" class="back-link">← Скасувати</a>
    <h2 class="messages-title">Редагувати повідомлення</h2>
    
    <?php foreach ($errors as $error): ?>
        <p class="msg-error"><?php echo $error; ?></p>
    <?php endforeach; ?>

    <form method="POST">
        <div class="form-group">
            <input type="text" name="username" value="<?php echo htmlspecialchars($_POST['username'] ?? $messageData['username']); ?>">
        </div>
        <div class="form-group">
            <input type="email" name="email" value="<?php echo htmlspecialchars($_POST['email'] ?? $messageData['email']); ?>">
        </div>
        <div class="form-group">
            <textarea name="msg" rows="5"><?php echo htmlspecialchars($_POST['msg'] ?? $messageData['msg']); ?></textarea>
        </div>
        <button type="submit" class="btn-submit-edit">Оновити</button>
    </form>
</div>

<?php include 'includes/footer.php'; ?>
