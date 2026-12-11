<?php

declare(strict_types=1);

namespace App\View;

use App\Entity\Todo;

/**
 * The JSON shape of a todo, as documented in public/openapi.yaml.
 */
final class TodoView
{
    /**
     * @return array{key: string, title: string, description: string|null, completed: bool, createdAt: string, updatedAt: string}
     */
    public static function from(Todo $todo): array
    {
        return [
            'key' => $todo->getKey(),
            'title' => $todo->getTitle(),
            'description' => $todo->getDescription(),
            'completed' => $todo->isCompleted(),
            'createdAt' => $todo->getCreatedAt()->format(\DATE_ATOM),
            'updatedAt' => $todo->getUpdatedAt()->format(\DATE_ATOM),
        ];
    }
}
