<?php
/**
 * Contrôleur frontal de l'API (toutes les URL /api/... arrivent ici, voir .htaccess).
 *
 * Étape 2 (MVP) : une seule route, /api/health, pour vérifier en ligne que
 * PHP fonctionne et dans quelle version. Le vrai routeur, PDO et MySQL
 * arrivent à l'étape 3.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($path === '/api/health' && ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    echo json_encode([
        'status' => 'ok',
        // Utile pour valider le déploiement ; sera retiré à l'étape 6 (sécurité).
        'php' => PHP_VERSION,
        'time' => gmdate('c'),
    ], JSON_THROW_ON_ERROR);
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'not_found'], JSON_THROW_ON_ERROR);
