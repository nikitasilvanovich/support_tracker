<?php

namespace App\Services;

use App\Models\User;

class AuthService
{
    private ?array $currentUser = null;

    public function generateToken(array $user): string
    {

        $payload = [
            'user_id' => $user['id'],
            'username' => $user['username'],
            'role' => $user['role'],
            'exp' => time() + (24 * 60 * 60)
        ];
        
        return base64_encode(json_encode($payload));
    }

    public function validateToken(string $token): ?array
    {
        try {
            $payload = json_decode(base64_decode($token), true);
            
            if (!$payload || $payload['exp'] < time()) {
                return null;
            }

            $userModel = new User();
            $user = $userModel->findById($payload['user_id']);
            
            return $user ?: null;
        } catch (\Exception $e) {
            return null;
        }
    }

    public function getCurrentUser(): ?array
    {
        if ($this->currentUser !== null) {
            return $this->currentUser;
        }

        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        
        if (strpos($authHeader, 'Bearer ') === 0) {
            $token = substr($authHeader, 7);
            $this->currentUser = $this->validateToken($token);
        }

        return $this->currentUser;
    }

    public function requireAuth(): ?array
    {
        $user = $this->getCurrentUser();
        
        if (!$user) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Authentication required']);
            exit;
        }

        return $user;
    }

    public function requireRole(string $role): ?array
    {
        $user = $this->requireAuth();
        
        if ($user['role'] !== $role) {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Insufficient permissions']);
            exit;
        }

        return $user;
    }
}
