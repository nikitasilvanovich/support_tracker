<?php

$vendorDir = dirname(__DIR__);
$baseDir = dirname($vendorDir);

return array(
    'App\\Controllers\\AuthController' => $baseDir . '/src/Controllers/AuthController.php',
    'App\\Controllers\\StatusController' => $baseDir . '/src/Controllers/StatusController.php',
    'App\\Controllers\\TagController' => $baseDir . '/src/Controllers/TagController.php',
    'App\\Controllers\\TicketController' => $baseDir . '/src/Controllers/TicketController.php',
    'App\\Database\\Connection' => $baseDir . '/src/Database/Connection.php',
    'App\\Models\\Response' => $baseDir . '/src/Models/Response.php',
    'App\\Models\\Status' => $baseDir . '/src/Models/Status.php',
    'App\\Models\\Tag' => $baseDir . '/src/Models/Tag.php',
    'App\\Models\\Ticket' => $baseDir . '/src/Models/Ticket.php',
    'App\\Models\\User' => $baseDir . '/src/Models/User.php',
    'App\\Router' => $baseDir . '/src/Router.php',
    'App\\Services\\AuthService' => $baseDir . '/src/Services/AuthService.php',
    'Composer\\InstalledVersions' => $vendorDir . '/composer/InstalledVersions.php',
);
