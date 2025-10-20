<?php

namespace App\Models;

use App\Database\Connection;
use PDO;

class Tag
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Connection::getInstance();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO tags (name, color) VALUES (?, ?)"
        );
        
        $stmt->execute([
            $data['name'],
            $data['color'] ?? '#007bff'
        ]);
        
        return (int) $this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM tags WHERE id = ?");
        $stmt->execute([$id]);
        
        $tag = $stmt->fetch();
        return $tag ?: null;
    }

    public function findByName(string $name): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM tags WHERE name = ?");
        $stmt->execute([$name]);
        
        $tag = $stmt->fetch();
        return $tag ?: null;
    }

    public function getAll(): array
    {
        $stmt = $this->db->query("SELECT * FROM tags ORDER BY name");
        return $stmt->fetchAll();
    }

    public function update(int $id, array $data): bool
    {
        $allowedFields = ['name', 'color'];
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
        $sql = "UPDATE tags SET " . implode(', ', $setParts) . " WHERE id = ?";
        
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($values);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM tags WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
