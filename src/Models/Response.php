<?php

namespace App\Models;

use App\Database\Connection;
use PDO;

class Response
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Connection::getInstance();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO responses (ticket_id, admin_id, message) VALUES (?, ?, ?)"
        );
        
        $stmt->execute([
            $data['ticket_id'],
            $data['admin_id'],
            $data['message']
        ]);
        
        return (int) $this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("
            SELECT r.*, u.username as admin_username
            FROM responses r
            LEFT JOIN users u ON r.admin_id = u.id
            WHERE r.id = ?
        ");
        
        $stmt->execute([$id]);
        $response = $stmt->fetch();
        return $response ?: null;
    }

    public function getByTicketId(int $ticketId): array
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

    public function update(int $id, array $data): bool
    {
        $allowedFields = ['message'];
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
        $sql = "UPDATE responses SET " . implode(', ', $setParts) . " WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($values);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM responses WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
