<?php
// =============================================
// PawHaven – api/book-appointment.php
// POST  /api/book-appointment.php
// Books a veterinary appointment for the logged-in user
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('POST');
requireMethod('POST');

$user = requireSession();
$body = getBody();

// ── Sanitize inputs ───────────────────────────────────────────────────────────
$owner_name   = clean($body['owner_name']   ?? '');
$phone        = clean($body['phone']        ?? '');
$email        = filter_var(trim($body['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$pet_name     = clean($body['pet_name']     ?? '');
$pet_type     = clean($body['pet_type']     ?? '');
$service_type = clean($body['service_type'] ?? '');
$appt_date    = $body['appt_date']          ?? '';
$appt_time    = $body['appt_time']          ?? '';
$notes        = clean($body['notes']        ?? '');

// ── Validate ──────────────────────────────────────────────────────────────────
if (!$owner_name || !$phone || !$email || !$pet_name || !$pet_type || !$service_type || !$appt_date || !$appt_time) {
    respond(false, 'All required fields must be filled.', [], 422);
}
if (!validEmail($email)) {
    respond(false, 'Invalid email address.', [], 422);
}
if ($appt_date < date('Y-m-d')) {
    respond(false, 'Appointment date must be today or in the future.', [], 422);
}

$allowedPetTypes = ['dog','cat','bird','rabbit','fish','other'];
if (!in_array($pet_type, $allowedPetTypes)) {
    respond(false, 'Invalid pet type.', [], 422);
}

$allowedServices = ['checkup','vaccination','surgery','grooming','dental','emergency'];
if (!in_array($service_type, $allowedServices)) {
    respond(false, 'Invalid service type.', [], 422);
}

$db = getDB();

// ── Check for time-slot clash (same date + time already booked) ───────────────
$clash = $db->prepare("
    SELECT id FROM appointments
    WHERE appt_date = :date AND appt_time = :time AND status != 'cancelled'
    LIMIT 1
");
$clash->execute([':date' => $appt_date, ':time' => $appt_time]);
if ($clash->fetch()) {
    respond(false, 'That time slot is already booked. Please choose a different time.', [], 409);
}

// ── Generate unique reference ─────────────────────────────────────────────────
$reference = generateRef('PAW');

// ── INSERT appointment ────────────────────────────────────────────────────────
$stmt = $db->prepare("
    INSERT INTO appointments
        (reference, user_id, owner_name, phone, email, pet_name, pet_type,
         service_type, appt_date, appt_time, notes, status, created_at)
    VALUES
        (:ref, :uid, :owner_name, :phone, :email, :pet_name, :pet_type,
         :service_type, :appt_date, :appt_time, :notes, 'pending', NOW())
");
$stmt->execute([
    ':ref'          => $reference,
    ':uid'          => $user['id'],
    ':owner_name'   => $owner_name,
    ':phone'        => $phone,
    ':email'        => $email,
    ':pet_name'     => $pet_name,
    ':pet_type'     => $pet_type,
    ':service_type' => $service_type,
    ':appt_date'    => $appt_date,
    ':appt_time'    => $appt_time,
    ':notes'        => $notes,
]);

respond(true, 'Appointment booked successfully.', ['reference' => $reference], 201);
?>
