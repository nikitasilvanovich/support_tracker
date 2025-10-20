<?php

namespace App\Controllers;

use App\Models\Ticket;
use App\Models\Status;
use App\Models\Tag;
use App\Models\Response;
use App\Services\AuthService;

class TicketController
{
    private Ticket $ticketModel;
    private Status $statusModel;
    private Tag $tagModel;
    private Response $responseModel;
    private AuthService $authService;

    public function __construct()
    {
        $this->ticketModel = new Ticket();
        $this->statusModel = new Status();
        $this->tagModel = new Tag();
        $this->responseModel = new Response();
        $this->authService = new AuthService();
    }

    public function index(): void
    {
        $user = $this->authService->requireAuth();
        
        $filters = [];
        $sort = [];

        if (isset($_GET['status_id']) && $_GET['status_id'] !== '') {
            $filters['status_id'] = (int) $_GET['status_id'];
        }

        if (isset($_GET['search']) && $_GET['search'] !== '') {
            $filters['search'] = $_GET['search'];
        }

        if (isset($_GET['sort_field']) && isset($_GET['sort_direction'])) {
            $sort['field'] = $_GET['sort_field'];
            $sort['direction'] = $_GET['sort_direction'];
        }

        if ($user['role'] === 'client') {
            $filters['client_id'] = $user['id'];
        }

        $tickets = $this->ticketModel->getAll($filters, $sort);
        
        $this->sendResponse(['tickets' => $tickets]);
    }

    public function show(int $id): void
    {
        $user = $this->authService->requireAuth();
        
        $ticket = $this->ticketModel->findById($id);
        
        if (!$ticket) {
            $this->sendResponse(['error' => 'Ticket not found'], 404);
            return;
        }

        if ($user['role'] === 'client' && $ticket['client_id'] !== $user['id']) {
            $this->sendResponse(['error' => 'Access denied'], 403);
            return;
        }

        $this->sendResponse(['ticket' => $ticket]);
    }

    public function store(): void
    {
        $user = $this->authService->requireAuth();

        if ($user['role'] !== 'client') {
            $this->sendResponse(['error' => 'Only clients can create tickets'], 403);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['title']) || !isset($input['description'])) {
            $this->sendResponse(['error' => 'Title and description are required'], 400);
            return;
        }

        $todoStatus = $this->statusModel->findByName('ToDo');
        if (!$todoStatus) {
            $this->sendResponse(['error' => 'Default status not found'], 500);
            return;
        }

        $ticketId = $this->ticketModel->create([
            'title' => $input['title'],
            'description' => $input['description'],
            'status_id' => $todoStatus['id'],
            'client_id' => $user['id']
        ]);

        $ticket = $this->ticketModel->findById($ticketId);
        
        $this->sendResponse(['ticket' => $ticket], 201);
    }

    public function update(int $id): void
    {
        $user = $this->authService->requireAuth();
        
        $ticket = $this->ticketModel->findById($id);
        
        if (!$ticket) {
            $this->sendResponse(['error' => 'Ticket not found'], 404);
            return;
        }

        if ($user['role'] === 'client') {
            if ($ticket['client_id'] !== $user['id']) {
                $this->sendResponse(['error' => 'Access denied'], 403);
                return;
            }
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $updateData = [];
        
        if (isset($input['title'])) {
            $updateData['title'] = $input['title'];
        }
        
        if (isset($input['description'])) {
            $updateData['description'] = $input['description'];
        }

        if ($user['role'] === 'admin') {
            if (isset($input['status_id'])) {
                $updateData['status_id'] = $input['status_id'];
            }
            
            if (isset($input['admin_id'])) {
                $updateData['admin_id'] = $input['admin_id'];
            }
        }

        if (empty($updateData)) {
            $this->sendResponse(['error' => 'No valid fields to update'], 400);
            return;
        }

        $success = $this->ticketModel->update($id, $updateData);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to update ticket'], 500);
            return;
        }

        $updatedTicket = $this->ticketModel->findById($id);
        
        $this->sendResponse(['ticket' => $updatedTicket]);
    }

    public function assignTags(int $id): void
    {
        $user = $this->authService->requireRole('admin');
        
        $ticket = $this->ticketModel->findById($id);
        
        if (!$ticket) {
            $this->sendResponse(['error' => 'Ticket not found'], 404);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['tag_ids']) || !is_array($input['tag_ids'])) {
            $this->sendResponse(['error' => 'tag_ids array is required'], 400);
            return;
        }

        $success = $this->ticketModel->assignTags($id, $input['tag_ids']);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to assign tags'], 500);
            return;
        }

        $updatedTicket = $this->ticketModel->findById($id);
        
        $this->sendResponse(['ticket' => $updatedTicket]);
    }

    public function addResponse(int $id): void
    {
        $user = $this->authService->requireRole('admin');
        
        $ticket = $this->ticketModel->findById($id);
        
        if (!$ticket) {
            $this->sendResponse(['error' => 'Ticket not found'], 404);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['message'])) {
            $this->sendResponse(['error' => 'Message is required'], 400);
            return;
        }

        $responseId = $this->responseModel->create([
            'ticket_id' => $id,
            'admin_id' => $user['id'],
            'message' => $input['message']
        ]);

        $response = $this->responseModel->findById($responseId);
        
        $this->sendResponse(['response' => $response], 201);
    }

    public function delete(int $id): void
    {
        $user = $this->authService->requireRole('admin');
        
        $ticket = $this->ticketModel->findById($id);
        
        if (!$ticket) {
            $this->sendResponse(['error' => 'Ticket not found'], 404);
            return;
        }

        $success = $this->ticketModel->delete($id);
        
        if (!$success) {
            $this->sendResponse(['error' => 'Failed to delete ticket'], 500);
            return;
        }

        $this->sendResponse(['message' => 'Ticket deleted successfully']);
    }

    private function sendResponse(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
