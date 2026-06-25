<?php
// =============================================
// PawHaven – api/get-profile.php
// GET  /api/get-profile.php
// Returns the profile data for the logged-in user
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('GET');
requireMethod('GET');

$user = requireSession();
$db   = getDB();

$stmt = $db->prepare("
    SELECT id, firstname, lastname, email, phone, created_at
    FROM users WHERE id = :id LIMIT 1
");
$stmt->execute([':id' => $user['id']]);
$profile = $stmt->fetch();

if (!$profile) {
    respond(false, 'User not found.', [], 404);
}

respond(true, '', ['user' => $profile]);
?>
