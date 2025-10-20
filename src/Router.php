<?php

namespace App;

use App\Controllers\AuthController;
use App\Controllers\TicketController;
use App\Controllers\StatusController;
use App\Controllers\TagController;

class Router
{
    private array $routes = [];

    public function __construct()
    {
        $this->setupRoutes();
    }

    private function setupRoutes(): void
    {

        $this->addRoute('POST', '/api/auth/login', [AuthController::class, 'login']);
        $this->addRoute('POST', '/api/auth/register', [AuthController::class, 'register']);
        $this->addRoute('GET', '/api/auth/me', [AuthController::class, 'me']);

        $this->addRoute('GET', '/api/tickets', [TicketController::class, 'index']);
        $this->addRoute('POST', '/api/tickets', [TicketController::class, 'store']);
        $this->addRoute('GET', '/api/tickets/(\d+)', [TicketController::class, 'show']);
        $this->addRoute('PUT', '/api/tickets/(\d+)', [TicketController::class, 'update']);
        $this->addRoute('DELETE', '/api/tickets/(\d+)', [TicketController::class, 'delete']);
        $this->addRoute('POST', '/api/tickets/(\d+)/tags', [TicketController::class, 'assignTags']);
        $this->addRoute('POST', '/api/tickets/(\d+)/responses', [TicketController::class, 'addResponse']);

        $this->addRoute('GET', '/api/statuses', [StatusController::class, 'index']);
        $this->addRoute('POST', '/api/statuses', [StatusController::class, 'store']);
        $this->addRoute('GET', '/api/statuses/(\d+)', [StatusController::class, 'show']);
        $this->addRoute('PUT', '/api/statuses/(\d+)', [StatusController::class, 'update']);
        $this->addRoute('DELETE', '/api/statuses/(\d+)', [StatusController::class, 'delete']);

        $this->addRoute('GET', '/api/tags', [TagController::class, 'index']);
        $this->addRoute('POST', '/api/tags', [TagController::class, 'store']);
        $this->addRoute('GET', '/api/tags/(\d+)', [TagController::class, 'show']);
        $this->addRoute('PUT', '/api/tags/(\d+)', [TagController::class, 'update']);
        $this->addRoute('DELETE', '/api/tags/(\d+)', [TagController::class, 'delete']);
    }

    private function addRoute(string $method, string $path, array $handler): void
    {
        $this->routes[] = [
            'method' => $method,
            'path' => $path,
            'handler' => $handler
        ];
    }

    public function handleRequest(): void
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        
        $scriptName = dirname($_SERVER['SCRIPT_NAME']);
        if ($scriptName !== '/' && $scriptName !== '\\') {
            $path = substr($path, strlen($scriptName));
        }

        foreach ($this->routes as $route) {
            if ($route['method'] === $method) {
                $pattern = '#^' . $route['path'] . '$#';
                
                if (preg_match($pattern, $path, $matches)) {
                    $this->callHandler($route['handler'], array_slice($matches, 1));
                    return;
                }
            }
        }

        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Route not found', 'path' => $path, 'method' => $method]);
    }

    private function callHandler(array $handler, array $params = []): void
    {
        [$controllerClass, $method] = $handler;
        
        $controller = new $controllerClass();
        
        if (empty($params)) {
            $controller->$method();
        } else {
            $controller->$method(...$params);
        }
    }
}
