<?php

namespace App\Controllers;

use App\Models\User;
use App\Services\AuthService;

class AuthController
{
    private AuthService $authService;
    private User $userModel;

    public function __construct()
    {
        $this->authService = new AuthService();
        $this->userModel = new User();
    }

    public function login(): void
    {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['username']) || !isset($input['password'])) {
            $this->sendResponse(['error' => 'Username and password are required'], 400);
            return;
        }

        $user = $this->userModel->findByUsername($input['username']);
        
        if (!$user || !$this->userModel->verifyPassword($input['password'], $user['password'])) {
            $this->sendResponse(['error' => 'Invalid credentials'], 401);
            return;
        }

        $token = $this->authService->generateToken($user);
        
        $this->sendResponse([
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'role' => $user['role']
            ]
        ]);
    }

    public function register(): void
    {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['username']) || !isset($input['password'])) {
            $this->sendResponse(['error' => 'Username and password are required'], 400);
            return;
        }

        if ($this->userModel->findByUsername($input['username'])) {
            $this->sendResponse(['error' => 'Username already exists'], 409);
            return;
        }

        $userId = $this->userModel->create($input['username'], $input['password'], 'client');
        $user = $this->userModel->findById($userId);
        
        $token = $this->authService->generateToken($user);
        
        $this->sendResponse([
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'role' => $user['role']
            ]
        ], 201);
    }

    public function me(): void
    {
        $user = $this->authService->getCurrentUser();
        
        if (!$user) {
            $this->sendResponse(['error' => 'Unauthorized'], 401);
            return;
        }

        $this->sendResponse([
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'role' => $user['role']
            ]
        ]);
    }

    private function sendResponse(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
