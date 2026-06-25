<?php
// =============================================
// PawHaven – api/place-order.php
// POST  /api/place-order.php
// Saves a shop order + decrements product stock
// Requires logged-in session
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('POST');
requireMethod('POST');

$user = requireSession();   // returns ['id', 'firstname', 'email'] or exits with 401
$body = getBody();

// ── Validate cart ─────────────────────────────────────────────────────────────
$items = $body['items'] ?? [];
if (empty($items) || !is_array($items)) {
    respond(false, 'Cart is empty.', [], 422);
}

$db = getDB();

// ── Verify every item exists in DB and has enough stock ───────────────────────
$verifiedItems = [];
$total         = 0;

foreach ($items as $item) {
    $productId = (int)($item['id'] ?? 0);
    $qty       = (int)($item['qty'] ?? 0);

    if ($productId <= 0 || $qty <= 0) {
        respond(false, 'Invalid item in cart.', [], 422);
    }

    $p = $db->prepare("SELECT id, name, price, stock FROM products WHERE id = :id LIMIT 1");
    $p->execute([':id' => $productId]);
    $product = $p->fetch();

    if (!$product) {
        respond(false, "Product ID $productId not found.", [], 404);
    }
    if ($product['stock'] < $qty) {
        respond(false, "Sorry, only {$product['stock']} of '{$product['name']}' left in stock.", [], 409);
    }

    $lineTotal       = $product['price'] * $qty;
    $total          += $lineTotal;
    $verifiedItems[] = [
        'product_id' => $productId,
        'name'       => $product['name'],
        'price'      => $product['price'],
        'qty'        => $qty,
        'line_total' => $lineTotal,
    ];
}

// ── Generate order reference ──────────────────────────────────────────────────
$orderRef = generateRef('ORD');

// ── Begin transaction: insert order + decrement stock atomically ──────────────
$db->beginTransaction();

try {
    // Insert order header
    $ord = $db->prepare("
        INSERT INTO orders (order_ref, user_id, total_amount, status, created_at)
        VALUES (:ref, :uid, :total, 'pending', NOW())
    ");
    $ord->execute([
        ':ref'   => $orderRef,
        ':uid'   => $user['id'],
        ':total' => $total,
    ]);
    $orderId = (int) $db->lastInsertId();

    // Insert each order line + update stock
    $line = $db->prepare("
        INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
        VALUES (:order_id, :product_id, :qty, :unit_price, :line_total)
    ");
    $deduct = $db->prepare("
        UPDATE products SET stock = stock - :qty WHERE id = :id
    ");

    foreach ($verifiedItems as $vi) {
        $line->execute([
            ':order_id'   => $orderId,
            ':product_id' => $vi['product_id'],
            ':qty'        => $vi['qty'],
            ':unit_price' => $vi['price'],
            ':line_total' => $vi['line_total'],
        ]);
        $deduct->execute([':qty' => $vi['qty'], ':id' => $vi['product_id']]);
    }

    $db->commit();

} catch (Exception $e) {
    $db->rollBack();
    respond(false, 'Order failed: ' . $e->getMessage(), [], 500);
}

respond(true, 'Order placed successfully.', [
    'order_ref' => $orderRef,
    'total'     => $total,
    'items'     => $verifiedItems,
], 201);
?>
