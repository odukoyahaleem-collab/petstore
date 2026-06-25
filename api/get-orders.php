<?php
// =============================================
// PawHaven – api/get-orders.php
// GET  /api/get-orders.php
// Returns all orders for the currently logged-in user
// Each order includes its line items
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('GET');
requireMethod('GET');

$user = requireSession();
$db   = getDB();

// ── Fetch all orders for this user ────────────────────────────────────────────
$orders = $db->prepare("
    SELECT id, order_ref, total_amount, status, created_at
    FROM orders
    WHERE user_id = :uid
    ORDER BY created_at DESC
");
$orders->execute([':uid' => $user['id']]);
$orderRows = $orders->fetchAll();

// ── For each order, fetch line items ─────────────────────────────────────────
$lineStmt = $db->prepare("
    SELECT oi.quantity, oi.unit_price, oi.line_total,
           p.name, p.emoji, p.category
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = :order_id
");

foreach ($orderRows as &$order) {
    $lineStmt->execute([':order_id' => $order['id']]);
    $order['items'] = $lineStmt->fetchAll();
}
unset($order);

respond(true, '', ['orders' => $orderRows]);
?>
