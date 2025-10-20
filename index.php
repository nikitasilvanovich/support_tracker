<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

if (!isset($_SERVER['REQUEST_METHOD'])) {
    $_SERVER['REQUEST_METHOD'] = 'GET';
}

if (!isset($_SERVER['REQUEST_URI'])) {
    $_SERVER['REQUEST_URI'] = '/';
}

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/vendor/autoload.php';

use App\Router;
use App\Database\Connection;

$dbConfig = require __DIR__ . '/config/database.php';
Connection::setConfig($dbConfig);

file_put_contents(__DIR__ . '/debug.log', date('Y-m-d H:i:s') . " - REQUEST: " . $_SERVER['REQUEST_URI'] . "\n", FILE_APPEND);

try {
    $router = new Router();
    $router->handleRequest();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Internal server error',
        'message' => $e->getMessage()
    ]);
}

