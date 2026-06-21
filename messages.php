<?php
/**
 * FinanceTrackerFF — Список повідомлень (Read)
 *
 * Частина CRUD-операцій (ЛР12).
 * Відображає всі записи з таблиці `form` у зворотному хронологічному порядку.
 * Підтримує пошук за іменем (GET-параметр `search` → SQL LIKE).
 *
 * Кожен запис має кнопки «Редагувати» та «Видалити».
 */
require_once __DIR__ . '/api/db.php';

$searchQuery = $_GET['search'] ?? '';

if ($searchQuery !== '') {
    $stmt = $pdo->prepare("SELECT * FROM form WHERE username LIKE ? ORDER BY id DESC");
    $stmt->execute(['%' . $searchQuery . '%']);
} else {
    $stmt = $pdo->query("SELECT * FROM form ORDER BY id DESC");
}
$messages = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>
<?php include 'includes/header.php'; ?>
    <link rel="stylesheet" href="assets/css/messages.css">

    <div class="container-sm">
        <a href="index.html" class="back-link">← Back to Home</a>
        <h1 class="messages-title">User Messages</h1>

        <div class="messages-header">
            <a href="create_message.php" class="btn-new-msg">Додати новий запис</a>
            
            <form method="GET" class="msg-search-form">
                <input type="text" name="search" placeholder="Пошук за іменем..." value="<?php echo htmlspecialchars($searchQuery); ?>" class="msg-search-input">
                <button type="submit" class="btn-search">Шукати</button>
                <?php if ($searchQuery !== ''): ?>
                    <a href="messages.php" class="btn-reset">Скинути</a>
                <?php endif; ?>
            </form>
        </div>

        <?php foreach ($messages as $msg): ?>
            <div class="msg-card">
                <h3><?php echo htmlspecialchars($msg['username']); ?></h3>
                <small><?php echo htmlspecialchars($msg['email']); ?> | <?php echo htmlspecialchars($msg['created_at']); ?></small>
                <p><?php echo htmlspecialchars($msg['msg']); ?></p>
                <div class="msg-actions">
                    <a href="edit_message.php?id=<?php echo $msg['id']; ?>" class="msg-action-edit">Редагувати</a>
                    <a href="delete_message.php?id=<?php echo $msg['id']; ?>" class="msg-action-delete" onclick="return confirm('Видалити запис?');">Видалити</a>
                </div>
            </div>
        <?php endforeach; ?>
    </div>

<?php include 'includes/footer.php'; ?>
