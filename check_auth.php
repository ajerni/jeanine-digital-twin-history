<?php
/**
 * Authentication Check
 * Returns whether user is authenticated
 */

session_start();
require_once 'config.php';

header('Content-Type: application/json');

// Check if authenticated
$authenticated = isset($_SESSION['authenticated']) && $_SESSION['authenticated'] === true;

// Check session timeout
if ($authenticated && isset($_SESSION['login_time'])) {
    $elapsed = time() - $_SESSION['login_time'];
    if ($elapsed > $sessionLifetime) {
        // Session expired
        session_destroy();
        $authenticated = false;
    }
}

echo json_encode([
    'authenticated' => $authenticated
]);

