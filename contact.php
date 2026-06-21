<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: support.html');
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');

$errors = [];

if ($name === '') {
    $errors[] = "Please enter your name.";
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = "Please enter a valid email.";
}

$messageLength = function_exists('mb_strlen') ? mb_strlen($message) : strlen($message);
if ($messageLength < 10) {
    $errors[] = "Message must be at least 10 characters.";
}

if (empty($errors)) {
    $nameSafe = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
    $emailSafe = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
    $messageSafe = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');

    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0775, true);
    }

    $line = date('Y-m-d H:i:s') . ' | ' . $nameSafe . ' | ' . $emailSafe . ' | ' . str_replace(["\r", "\n"], ' ', $messageSafe) . PHP_EOL;
    file_put_contents($dataDir . '/messages.txt', $line, FILE_APPEND);
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Form Result</title>
    <link rel="stylesheet" href="assets/css/support.css">
</head>

<body>
    <div class="support-page">
        <a href="support.html" class="back-link">← Back to Support</a>

        <?php if (!empty($errors)): ?>
            <h1>Submission Error</h1>
            <div class="form-box">
                <div class="form-status form-status--error">
                    <?php foreach ($errors as $error): ?>
                        <p><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></p>
                    <?php endforeach; ?>
                </div>
            </div>
        <?php else: ?>
            <h1>Message Sent</h1>
            <div class="form-box">
                <div class="form-status form-status--success">
                    <p>Thank you, <?php echo $nameSafe; ?>.</p>
                    <p>Your request has been received successfully.</p>
                </div>
            </div>
        <?php endif; ?>
    </div>
</body>

</html>
