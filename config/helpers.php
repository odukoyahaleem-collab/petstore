<?php
// =============================================
// PawHaven – config/helpers.php
// Shared helper functions for all PHP backend files
// =============================================

// ── Send a JSON response and stop execution ──────────────────────────────────
function respond(bool $success, string $message = '', array $data = [], int $httpCode = 200): void {
    http_response_code($httpCode);
    echo json_encode(array_merge(['success' => $success, 'message' => $message], $data));
    exit;
}

// ── Set common CORS + JSON headers ───────────────────────────────────────────
function setHeaders(string $allowedMethods = 'GET, POST'): void {
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header("Access-Control-Allow-Methods: $allowedMethods");
    header('Access-Control-Allow-Headers: Content-Type');

    // Handle pre-flight OPTIONS request
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

// ── Decode and return the JSON body from a Fetch API request ─────────────────
function getBody(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        respond(false, 'Invalid or missing JSON body.', [], 400);
    }
    return $data;
}

// ── Sanitize a plain string (strip tags + extra whitespace) ──────────────────
function clean(string $value): string {
    return htmlspecialchars(trim(strip_tags($value)), ENT_QUOTES, 'UTF-8');
}

// ── Validate an e-mail address ────────────────────────────────────────────────
function validEmail(string $email): bool {
    return (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
}

// ── Generate a unique reference string, e.g. PAW-3F9A1C2B ──────────────────
function generateRef(string $prefix = 'PAW'): string {
    return $prefix . '-' . strtoupper(bin2hex(random_bytes(4)));
}

// ── Require that the current request uses a specific HTTP method ──────────────
function requireMethod(string $method): void {
    if ($_SERVER['REQUEST_METHOD'] !== strtoupper($method)) {
        respond(false, 'Method not allowed.', [], 405);
    }
}

// ── Require a live PHP session (user must be logged in) ──────────────────────
function requireSession(): array {
    if (session_status() === PHP_SESSION_NONE) session_start();
    if (empty($_SESSION['user_id'])) {
        respond(false, 'Unauthorised. Please log in.', [], 401);
    }
    return [
        'id'        => $_SESSION['user_id'],
        'firstname' => $_SESSION['firstname'],
        'email'     => $_SESSION['email'],
    ];
}
?>
