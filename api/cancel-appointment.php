<?php
// =============================================
// PawHaven – cancel-appointment.php
// Cancels an appointment (PUT request from app.js)
// Pattern mirrors deactivate.php from CSC 392 project
// =============================================

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: PUT');
header('Access-Control-Allow-Headers: Content-Type');

$host     = 'localhost';
$dbname   = 'pawhaven';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'DB error.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$reference = htmlspecialchars(trim($input['reference'] ?? ''));

if (!$reference) {
    echo json_encode(['success' => false, 'message' => 'Reference required.']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE appointments SET status = 'cancelled' WHERE reference = :reference AND status != 'cancelled'");
    $stmt->execute([':reference' => $reference]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Appointment cancelled.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Appointment not found or already cancelled.']);
    }

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Update error: ' . $e->getMessage()]);
}
?>
