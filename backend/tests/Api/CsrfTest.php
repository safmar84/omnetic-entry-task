<?php

declare(strict_types=1);

namespace App\Tests\Api;

final class CsrfTest extends ApiTestCase
{
    public function testRejectsAChangeWithoutTheHeader(): void
    {
        $this->registerAs('anette');

        $this->requestWithoutHeader('POST', '/api/todos', ['title' => 'Sent from another site']);

        self::assertResponseStatusCodeSame(403);
        self::assertSame([], $this->json('GET', '/api/todos'));
    }

    public function testRejectsLoginWithoutTheHeader(): void
    {
        $this->registerAs('anette', 'correct horse');
        $this->logout();

        $this->requestWithoutHeader('POST', '/api/login', ['username' => 'anette', 'password' => 'correct horse']);

        self::assertResponseStatusCodeSame(403);
        $this->json('GET', '/api/me');
        self::assertResponseStatusCodeSame(401);
    }

    public function testReadsDoNotNeedTheHeader(): void
    {
        $this->registerAs('anette');

        $this->client->request('GET', '/api/todos', server: ['HTTP_ACCEPT' => 'application/json']);

        self::assertResponseIsSuccessful();
    }

    /**
     * @param array<string, mixed> $body
     */
    private function requestWithoutHeader(string $method, string $uri, array $body): void
    {
        $this->client->request(
            $method,
            $uri,
            server: ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'],
            content: json_encode($body, \JSON_THROW_ON_ERROR),
        );
    }
}
