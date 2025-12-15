<?php
/**
 * Login Handler
 * Handles login requests and sets session
 */

session_start();
require_once 'config.php';

header('Content-Type: application/json');

// If already logged in, return success
if (isset($_SESSION['authenticated']) && $_SESSION['authenticated'] === true) {
    echo json_encode(['success' => true, 'message' => 'Already authenticated']);
    exit;
}

// Check if password is provided
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_POST['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password required']);
    exit;
}

$password = $_POST['password'];

// Verify password
if (password_verify($password, $passwordHash)) {
    $_SESSION['authenticated'] = true;
    $_SESSION['login_time'] = time();
    
    // Regenerate session ID for security
    session_regenerate_id(true);
    
    echo json_encode(['success' => true, 'message' => 'Login successful']);
} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid password']);
}

