<?php
// =============================================
// PawHaven – api/get-appointments.php
// GET  /api/get-appointments.php
// Returns all appointments belonging to the logged-in user
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('GET');
requireMethod('GET');

$user = requireSession();
$db   = getDB();

$stmt = $db->prepare("
    SELECT reference, owner_name, pet_name, pet_type,
           service_type, appt_date, appt_time, notes, status, created_at
    FROM appointments
    WHERE user_id = :uid
    ORDER BY appt_date ASC, appt_time ASC
");
$stmt->execute([':uid' => $user['id']]);
$appointments = $stmt->fetchAll();

respond(true, '', ['appointments' => $appointments]);
?>
