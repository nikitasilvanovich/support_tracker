<?php

namespace App\Controllers;

use App\Models\Tag;
use App\Services\AuthService;

class TagController
{
    private Tag $tagModel;
    private AuthService $authService;

    public function __construct()
    {
        $this->tagModel = new Tag();
        $this->authService = new AuthService();
    }

    public function index(): void
    {
        $this->authService->requireAuth();
        
        $tags = $this->tagModel->getAll();
        
        $this->sendResponse(['tags' => $tags]);
    }

    public function show(int $id): void
    {
        $this->authService->requireAuth();
        
        $tag = $this->tagModel->findById($id);
        
        if (!$tag) {
            $this->sendResponse(['error' => 'Tag not found'], 404);
            return;
        }

        $this->sendResponse(['tag' => $tag]);
    }

    public function store(): void
    {
        $this->authService->requireRole('admin');
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['name'])) {
            $this->sendResponse(['error' => 'Name is required'], 400);
            return;
        }

        if ($this->tagModel->findByName($input['name'])) {
            $this->sendResponse(['error' => 'Tag with this name already exists'], 409);
            return;
        }

        $tagId = $this->tagModel->create($input);
        $tag = $this->tagModel->findById($tagId);
        
        $this->sendResponse(['tag' => $tag], 201);
    }

    public function update(int $id): void
    {
        $this->authService->requireRole('admin');
        
        $tag = $this->tagModel->findById($id);
        
        if (!$tag) {
            $this->sendResponse(['error' => 'Tag not found'], 404);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $updateData = [];
        
        if (isset($input['name'])) {
            $updateData['name'] = $input['name'];
        }
        
        if (isset($input['color'])) {
            $updateData['color'] = $input['color'];
        }

        if (empty($updateData)) {
            $this->sendResponse(['error' => 'No valid fields to update'], 400);
            return;
        }

        $success = $this->tagModel->update($id, $updateData);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to update tag'], 500);
            return;
        }

        $updatedTag = $this->tagModel->findById($id);
        
        $this->sendResponse(['tag' => $updatedTag]);
    }

    public function delete(int $id): void
    {
        $this->authService->requireRole('admin');
        
        $tag = $this->tagModel->findById($id);
        
        if (!$tag) {
            $this->sendResponse(['error' => 'Tag not found'], 404);
            return;
        }

        $success = $this->tagModel->delete($id);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to delete tag'], 500);
            return;
        }

        $this->sendResponse(['message' => 'Tag deleted successfully']);
    }

    private function sendResponse(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
