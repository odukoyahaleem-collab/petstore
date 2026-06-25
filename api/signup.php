<?php
// =============================================
// PawHaven – api/signup.php
// POST  /api/signup.php
// Registers a new user, hashes password with bcrypt
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('POST');
requireMethod('POST');
session_start();

$body = getBody();

// ── Pull & sanitize fields ────────────────────────────────────────────────────
$firstname = clean($body['firstname'] ?? '');
$lastname  = clean($body['lastname']  ?? '');
$email     = filter_var(trim($body['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$phone     = clean($body['phone']     ?? '');
$password  = $body['password']        ?? '';

// ── Validate ─────────────────────────────────────────────────────────────────
if (!$firstname || !$lastname || !$email || !$phone || !$password) {
    respond(false, 'All fields are required.', [], 422);
}
if (!validEmail($email)) {
    respond(false, 'Invalid email address.', [], 422);
}
if (strlen($password) < 6) {
    respond(false, 'Password must be at least 6 characters.', [], 422);
}

$db = getDB();

// ── Check for duplicate email ─────────────────────────────────────────────────
$chk = $db->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
$chk->execute([':email' => $email]);
if ($chk->fetch()) {
    respond(false, 'An account with this email already exists.', [], 409);
}

// ── Hash password (NEVER store plain text) ────────────────────────────────────
$hash = password_hash($password, PASSWORD_BCRYPT);

// ── INSERT new user ───────────────────────────────────────────────────────────
$stmt = $db->prepare("
    INSERT INTO users (firstname, lastname, email, phone, password_hash, created_at)
    VALUES (:firstname, :lastname, :email, :phone, :hash, NOW())
");
$stmt->execute([
    ':firstname' => $firstname,
    ':lastname'  => $lastname,
    ':email'     => $email,
    ':phone'     => $phone,
    ':hash'      => $hash,
]);

$userId = (int) $db->lastInsertId();

// ── Start session ─────────────────────────────────────────────────────────────
$_SESSION['user_id']   = $userId;
$_SESSION['firstname'] = $firstname;
$_SESSION['email']     = $email;

respond(true, 'Account created successfully.', [
    'user' => [
        'id'        => $userId,
        'firstname' => $firstname,
        'lastname'  => $lastname,
        'email'     => $email,
        'phone'     => $phone,
    ]
], 201);
?>
