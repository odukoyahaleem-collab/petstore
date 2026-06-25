<?php
// =============================================
// PawHaven – api/login.php
// POST  /api/login.php
// Authenticates user credentials, starts PHP session
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('POST');
requireMethod('POST');
session_start();

$body     = getBody();
$email    = filter_var(trim($body['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$password = $body['password'] ?? '';

if (!$email || !$password) {
    respond(false, 'Email and password are required.', [], 422);
}
if (!validEmail($email)) {
    respond(false, 'Invalid email address.', [], 422);
}

$db = getDB();

// ── Fetch user by email ───────────────────────────────────────────────────────
$stmt = $db->prepare("
    SELECT id, firstname, lastname, email, phone, password_hash
    FROM users WHERE email = :email LIMIT 1
");
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

// ── Verify password against bcrypt hash ──────────────────────────────────────
if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(false, 'Invalid email or password.', [], 401);
}

// ── Start session ─────────────────────────────────────────────────────────────
$_SESSION['user_id']   = $user['id'];
$_SESSION['firstname'] = $user['firstname'];
$_SESSION['email']     = $user['email'];

// Remove password hash before sending back to client
unset($user['password_hash']);

respond(true, 'Login successful.', ['user' => $user]);
?>
