<?php

namespace App\Models;

use App\Database\Connection;
use PDO;

class Status
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Connection::getInstance();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO statuses (name, description, color) VALUES (?, ?, ?)"
        );
        
        $stmt->execute([
            $data['name'],
            $data['description'] ?? null,
            $data['color'] ?? '#6c757d'
        ]);
        
        return (int) $this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM statuses WHERE id = ?");
        $stmt->execute([$id]);
        
        $status = $stmt->fetch();
        return $status ?: null;
    }

    public function findByName(string $name): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM statuses WHERE name = ?");
        $stmt->execute([$name]);
        
        $status = $stmt->fetch();
        return $status ?: null;
    }

    public function getAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM statuses ORDER BY name");
        return $stmt->fetchAll();
    }

    public function update(int $id, array $data): bool
    {
        $allowedFields = ['name', 'description', 'color'];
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
        $sql = "UPDATE statuses SET " . implode(', ', $setParts) . " WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($values);
    }

    public function delete(int $id): bool
    {

        $stmt = $this->db->prepare("SELECT COUNT(*) FROM tickets WHERE status_id = ?");
        $stmt->execute([$id]);
        $count = $stmt->fetchColumn();

        if ($count > 0) {
            return false; 
        }

        $stmt = $this->db->prepare("DELETE FROM statuses WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
