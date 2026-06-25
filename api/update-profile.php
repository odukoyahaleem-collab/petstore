<?php
// =============================================
// PawHaven – api/update-profile.php
// PUT  /api/update-profile.php
// Lets the logged-in user update their name and phone number
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('PUT');
requireMethod('PUT');

$user = requireSession();
$body = getBody();

$firstname = clean($body['firstname'] ?? '');
$lastname  = clean($body['lastname']  ?? '');
$phone     = clean($body['phone']     ?? '');

if (!$firstname || !$lastname || !$phone) {
    respond(false, 'First name, last name, and phone are required.', [], 422);
}

$db = getDB();

$stmt = $db->prepare("
    UPDATE users SET firstname = :firstname, lastname = :lastname, phone = :phone
    WHERE id = :id
");
$stmt->execute([
    ':firstname' => $firstname,
    ':lastname'  => $lastname,
    ':phone'     => $phone,
    ':id'        => $user['id'],
]);

// Update the session name too
$_SESSION['firstname'] = $firstname;

respond(true, 'Profile updated successfully.', [
    'user' => ['firstname' => $firstname, 'lastname' => $lastname, 'phone' => $phone]
]);
?>
