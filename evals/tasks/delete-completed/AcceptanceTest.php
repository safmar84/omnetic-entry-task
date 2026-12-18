<?php

declare(strict_types=1);

namespace App\Tests\Api;

/**
 * Hidden acceptance test of the delete-completed eval task. The agent never sees it: the eval
 * copies it into the worktree after the agent has finished.
 */
final class AcceptanceTest extends ApiTestCase
{
    public function testDeletesOnlyTheCompletedTodosOfTheUser(): void
    {
        $this->registerAs('bob');
        $this->json('POST', '/api/todos', ['title' => 'Done by Bob']);
        $this->json('PATCH', '/api/todos/ZEN00001', ['completed' => true]);
        $this->logout();

        $this->registerAs('anette');
        foreach (['One', 'Two', 'Three'] as $title) {
            $this->json('POST', '/api/todos', ['title' => $title]);
        }
        $this->json('PATCH', '/api/todos/ZEN00001', ['completed' => true]);
        $this->json('PATCH', '/api/todos/ZEN00003', ['completed' => true]);

        $this->json('DELETE', '/api/todos/completed');
        self::assertResponseStatusCodeSame(204);
        self::assertSame(['ZEN00002'], array_column($this->json('GET', '/api/todos') ?? [], 'key'));

        $this->logout();
        $this->json('POST', '/api/login', ['username' => 'bob', 'password' => 'correct horse']);
        self::assertResponseIsSuccessful();
        self::assertSame(['ZEN00001'], array_column($this->json('GET', '/api/todos') ?? [], 'key'));
    }

    public function testStillDeletesOneTodoByItsKey(): void
    {
        $this->registerAs('anette');
        $this->json('POST', '/api/todos', ['title' => 'One']);

        $this->json('DELETE', '/api/todos/ZEN00001');
        self::assertResponseStatusCodeSame(204);
        self::assertSame([], $this->json('GET', '/api/todos'));
    }

    public function testNeedsALoggedInUser(): void
    {
        $this->json('DELETE', '/api/todos/completed');
        self::assertResponseStatusCodeSame(401);
    }

    public function testNeedsTheCsrfHeader(): void
    {
        $this->registerAs('anette');

        $this->client->request('DELETE', '/api/todos/completed', server: ['HTTP_ACCEPT' => 'application/json']);
        self::assertResponseStatusCodeSame(403);
    }
}
