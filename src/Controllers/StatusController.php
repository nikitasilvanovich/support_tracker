<?php

namespace App\Controllers;

use App\Models\Status;
use App\Services\AuthService;

class StatusController
{
    private Status $statusModel;
    private AuthService $authService;

    public function __construct()
    {
        $this->statusModel = new Status();
        $this->authService = new AuthService();
    }

    public function index(): void
    {
        $this->authService->requireAuth();
        
        $statuses = $this->statusModel->getAll();
        
        $this->sendResponse(['statuses' => $statuses]);
    }

    public function show(int $id): void
    {
        $this->authService->requireAuth();
        
        $status = $this->statusModel->findById($id);
        
        if (!$status) {
            $this->sendResponse(['error' => 'Status not found'], 404);
            return;
        }

        $this->sendResponse(['status' => $status]);
    }

    public function store(): void
    {
        $this->authService->requireRole('admin');
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['name'])) {
            $this->sendResponse(['error' => 'Name is required'], 400);
            return;
        }

        if ($this->statusModel->findByName($input['name'])) {
            $this->sendResponse(['error' => 'Status with this name already exists'], 409);
            return;
        }

        $statusId = $this->statusModel->create($input);
        $status = $this->statusModel->findById($statusId);
        
        $this->sendResponse(['status' => $status], 201);
    }

    public function update(int $id): void
    {
        $this->authService->requireRole('admin');
        
        $status = $this->statusModel->findById($id);
        
        if (!$status) {
            $this->sendResponse(['error' => 'Status not found'], 404);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $updateData = [];
        
        if (isset($input['name'])) {
            $updateData['name'] = $input['name'];
        }
        
        if (isset($input['description'])) {
            $updateData['description'] = $input['description'];
        }
        
        if (isset($input['color'])) {
            $updateData['color'] = $input['color'];
        }

        if (empty($updateData)) {
            $this->sendResponse(['error' => 'No valid fields to update'], 400);
            return;
        }

        $success = $this->statusModel->update($id, $updateData);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to update status'], 500);
            return;
        }

        $updatedStatus = $this->statusModel->findById($id);
        
        $this->sendResponse(['status' => $updatedStatus]);
    }

    public function delete(int $id): void
    {
        $this->authService->requireRole('admin');
        
        $status = $this->statusModel->findById($id);
        
        if (!$status) {
            $this->sendResponse(['error' => 'Status not found'], 404);
            return;
        }

        $success = $this->statusModel->delete($id);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Cannot delete status that is in use'], 409);
            return;
        }

        $this->sendResponse(['message' => 'Status deleted successfully']);
    }

    private function sendResponse(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
