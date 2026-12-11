<?php

declare(strict_types=1);

namespace App\Tests\Api;

final class TodoTest extends ApiTestCase
{
    public function testCreatesTodosWithSequentialKeys(): void
    {
        $this->registerAs('anette');

        $first = $this->json('POST', '/api/todos', ['title' => 'Lunch with Eddie', 'description' => 'At noon']);
        self::assertResponseStatusCodeSame(201);
        $second = $this->json('POST', '/api/todos', ['title' => 'Meeting with Isabelle']);

        self::assertSame('ZEN00001', $first['key'] ?? null);
        self::assertSame('At noon', $first['description'] ?? null);
        self::assertFalse($first['completed'] ?? null);
        self::assertSame('ZEN00002', $second['key'] ?? null);
        self::assertArrayHasKey('description', $second ?? []);
        self::assertNull($second['description']);
    }

    public function testNeverReusesAKeyOfADeletedTodo(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'One']);
        $this->json('POST', '/api/todos', ['title' => 'Two']);

        $this->json('DELETE', '/api/todos/ZEN00002');
        self::assertResponseStatusCodeSame(204);
        $third = $this->json('POST', '/api/todos', ['title' => 'Three']);

        self::assertSame('ZEN00003', $third['key'] ?? null);
    }

    public function testKeysAreCountedPerUser(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'Hers']);
        $this->logout();

        $this->registerAs('eddie');
        $his = $this->json('POST', '/api/todos', ['title' => 'His']);

        self::assertSame('ZEN00001', $his['key'] ?? null);
    }

    public function testListsOnlyOwnTodos(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'Hers']);
        $this->logout();

        $this->registerAs('eddie');
        $this->json('POST', '/api/todos', ['title' => 'His']);
        $list = $this->json('GET', '/api/todos');

        self::assertSame(['His'], array_column($list ?? [], 'title'));
    }

    public function testCannotReadChangeOrDeleteAnotherUsersTodo(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'Hers']);
        $this->logout();
        $this->registerAs('eddie');

        $this->json('GET', '/api/todos/ZEN00001');
        self::assertResponseStatusCodeSame(404);
        $this->json('PATCH', '/api/todos/ZEN00001', ['completed' => true]);
        self::assertResponseStatusCodeSame(404);
        $this->json('DELETE', '/api/todos/ZEN00001');
        self::assertResponseStatusCodeSame(404);
    }

    public function testShowsUpdatesAndCompletesATodo(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'Draft', 'description' => 'Old']);

        $updated = $this->json('PATCH', '/api/todos/ZEN00001', ['title' => 'Final', 'description' => '']);
        self::assertResponseIsSuccessful();
        self::assertSame('Final', $updated['title'] ?? null);
        self::assertArrayHasKey('description', $updated ?? []);
        self::assertNull($updated['description']);

        $this->json('PATCH', '/api/todos/ZEN00001', ['completed' => true]);
        $shown = $this->json('GET', '/api/todos/ZEN00001');
        self::assertTrue($shown['completed'] ?? null);
        self::assertSame('Final', $shown['title'] ?? null);
    }

    public function testRejectsABlankTitle(): void
    {
        $this->registerAs('anette');

        $response = $this->json('POST', '/api/todos', ['title' => '   ']);

        self::assertResponseStatusCodeSame(422);
        self::assertArrayHasKey('title', $response['violations'] ?? []);
    }

    public function testUnknownKeyIs404(): void
    {
        $this->registerAs('anette');

        $response = $this->json('GET', '/api/todos/ZEN99999');

        self::assertResponseStatusCodeSame(404);
        self::assertSame('Todo not found.', $response['error'] ?? null);
    }
}
