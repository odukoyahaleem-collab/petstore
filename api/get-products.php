<?php
// =============================================
// PawHaven – api/get-products.php
// GET  /api/get-products.php
// GET  /api/get-products.php?category=food
// Returns all products or filters by category
// =============================================

require_once '../config/db.php';
require_once '../config/helpers.php';

setHeaders('GET');
requireMethod('GET');

$db = getDB();

$category = clean($_GET['category'] ?? '');

if ($category && $category !== 'all') {
    $stmt = $db->prepare("
        SELECT id, name, category, emoji, price, stock, description
        FROM products
        WHERE category = :category AND stock > 0
        ORDER BY name ASC
    ");
    $stmt->execute([':category' => $category]);
} else {
    $stmt = $db->query("
        SELECT id, name, category, emoji, price, stock, description
        FROM products
        WHERE stock > 0
        ORDER BY category, name ASC
    ");
}

$products = $stmt->fetchAll();

respond(true, '', ['products' => $products]);
?>
