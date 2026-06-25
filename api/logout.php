<?php
// =============================================
// PawHaven – api/logout.php
// POST  /api/logout.php
// Destroys the PHP session (server-side logout)
// =============================================

require_once '../config/helpers.php';

setHeaders('POST');
requireMethod('POST');

session_start();
session_unset();
session_destroy();

respond(true, 'Logged out successfully.');
?>
