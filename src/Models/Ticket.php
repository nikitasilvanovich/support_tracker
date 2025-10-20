<?php

namespace App\Models;

use App\Database\Connection;
use PDO;

class Ticket
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Connection::getInstance();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO tickets (title, description, status_id, client_id) VALUES (?, ?, ?, ?)"
        );
        
        $stmt->execute([
            $data['title'],
            $data['description'],
            $data['status_id'],
            $data['client_id']
        ]);
        
        return (int) $this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("
            SELECT t.*, s.name as status_name, s.color as status_color,
                   u.username as client_username, a.username as admin_username
            FROM tickets t
            LEFT JOIN statuses s ON t.status_id = s.id
            LEFT JOIN users u ON t.client_id = u.id
            LEFT JOIN users a ON t.admin_id = a.id
            WHERE t.id = ?
        ");
        
        $stmt->execute([$id]);
        $ticket = $stmt->fetch();
        
        if ($ticket) {
            $ticket['tags'] = $this->getTicketTags($id);
            $ticket['responses'] = $this->getTicketResponses($id);
        }
        
        return $ticket ?: null;
    }

    public function getAll(array $filters = [], array $sort = []): array
    {
        $where = [];
        $params = [];

        if (!empty($filters['status_id'])) {
            $where[] = "t.status_id = ?";
            $params[] = $filters['status_id'];
        }

        if (!empty($filters['client_id'])) {
            $where[] = "t.client_id = ?";
            $params[] = $filters['client_id'];
        }

        if (!empty($filters['admin_id'])) {
            $where[] = "t.admin_id = ?";
            $params[] = $filters['admin_id'];
        }

        if (!empty($filters['search'])) {
            $where[] = "(t.title LIKE ? OR t.description LIKE ?)";
            $searchTerm = '%' . $filters['search'] . '%';
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        $whereClause = !empty($where) ? 'WHERE ' . implode(' AND ', $where) : '';

        $orderBy = 'ORDER BY t.created_at DESC';
        if (!empty($sort['field']) && !empty($sort['direction'])) {
            $allowedFields = ['id', 'title', 'created_at', 'updated_at', 'status_name'];
            $allowedDirections = ['ASC', 'DESC'];
            
            if (in_array($sort['field'], $allowedFields) && in_array(strtoupper($sort['direction']), $allowedDirections)) {
                $orderBy = "ORDER BY {$sort['field']} " . strtoupper($sort['direction']);
            }
        }

        $sql = "
            SELECT t.*, s.name as status_name, s.color as status_color,
                   u.username as client_username, a.username as admin_username
            FROM tickets t
            LEFT JOIN statuses s ON t.status_id = s.id
            LEFT JOIN users u ON t.client_id = u.id
            LEFT JOIN users a ON t.admin_id = a.id
            $whereClause
            $orderBy
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $stmt->fetchAll();
    }

    public function update(int $id, array $data): bool
    {
        $allowedFields = ['title', 'description', 'status_id', 'admin_id'];
        $setParts = [];
        $values = [];

        foreach ($data as $field => $value) {
            if (in_array($field, $allowedFields)) {
                $setParts[] = "$field = ?";
                $values[] = $value;
            }
        }

        if (empty($setParts)) {
            return false;
        }

        $values[] = $id;
        $sql = "UPDATE tickets SET " . implode(', ', $setParts) . " WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($values);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM tickets WHERE id = ?");
        return $stmt->execute([$id]);
    }

    public function assignTags(int $ticketId, array $tagIds): bool
    {

        $stmt = $this->db->prepare("DELETE FROM ticket_tags WHERE ticket_id = ?");
        $stmt->execute([$ticketId]);

        if (!empty($tagIds)) {
            $stmt = $this->db->prepare("INSERT INTO ticket_tags (ticket_id, tag_id) VALUES (?, ?)");
            foreach ($tagIds as $tagId) {
                $stmt->execute([$ticketId, $tagId]);
            }
        }

        return true;
    }

    private function getTicketTags(int $ticketId): array
    {
        $stmt = $this->db->prepare("
            SELECT t.id, t.name, t.color
            FROM tags t
            INNER JOIN ticket_tags tt ON t.id = tt.tag_id
            WHERE tt.ticket_id = ?
        ");
        
        $stmt->execute([$ticketId]);
        return $stmt->fetchAll();
    }

    private function getTicketResponses(int $ticketId): array
    {
        $stmt = $this->db->prepare("
            SELECT r.*, u.username as admin_username
            FROM responses r
            LEFT JOIN users u ON r.admin_id = u.id
            WHERE r.ticket_id = ?
            ORDER BY r.created_at ASC
        ");
        
        $stmt->execute([$ticketId]);
        return $stmt->fetchAll();
    }
}
