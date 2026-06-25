<?php
// =============================================
// PawHaven – api/change-password.php
// PUT  /api/change-password.php
// Lets the logged-in user change their password
// Verifies old password before setting a new hashed one
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('PUT');
requireMethod('PUT');

$user = requireSession();
$body = getBody();

$currentPassword = $body['current_password'] ?? '';
$newPassword     = $body['new_password']     ?? '';
$confirmPassword = $body['confirm_password'] ?? '';

if (!$currentPassword || !$newPassword || !$confirmPassword) {
    respond(false, 'All password fields are required.', [], 422);
}
if (strlen($newPassword) < 6) {
    respond(false, 'New password must be at least 6 characters.', [], 422);
}
if ($newPassword !== $confirmPassword) {
    respond(false, 'New passwords do not match.', [], 422);
}

$db = getDB();

// ── Fetch current hash from DB ────────────────────────────────────────────────
$stmt = $db->prepare("SELECT password_hash FROM users WHERE id = :id LIMIT 1");
$stmt->execute([':id' => $user['id']]);
$row = $stmt->fetch();

if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
    respond(false, 'Current password is incorrect.', [], 401);
}

// ── Hash and save new password ────────────────────────────────────────────────
$newHash = password_hash($newPassword, PASSWORD_BCRYPT);

$upd = $db->prepare("UPDATE users SET password_hash = :hash WHERE id = :id");
$upd->execute([':hash' => $newHash, ':id' => $user['id']]);

respond(true, 'Password changed successfully.');
?>
