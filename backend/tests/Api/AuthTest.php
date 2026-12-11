<?php

declare(strict_types=1);

namespace App\Tests\Api;

use App\Repository\UserRepository;

final class AuthTest extends ApiTestCase
{
    public function testRegistrationLogsTheUserIn(): void
    {
        $user = $this->json('POST', '/api/register', ['username' => 'anette', 'password' => 'correct horse']);

        self::assertResponseStatusCodeSame(201);
        self::assertSame('anette', $user['username'] ?? null);
        self::assertSame('anette', $this->json('GET', '/api/me')['username'] ?? null);
    }

    public function testPasswordIsStoredHashed(): void
    {
        $this->registerAs('anette', 'correct horse');

        $stored = self::getContainer()->get(UserRepository::class)->findOneBy(['username' => 'anette'])?->getPassword();
        self::assertNotNull($stored);
        self::assertNotSame('correct horse', $stored);
        self::assertTrue(password_verify('correct horse', $stored));
    }

    public function testRejectsATakenUsername(): void
    {
        $this->registerAs('anette');
        $this->logout();

        $response = $this->json('POST', '/api/register', ['username' => 'anette', 'password' => 'another one']);

        self::assertResponseStatusCodeSame(422);
        self::assertArrayHasKey('username', $response['violations'] ?? []);
    }

    public function testRejectsInvalidRegistration(): void
    {
        $response = $this->json('POST', '/api/register', ['username' => '', 'password' => 'short']);

        self::assertResponseStatusCodeSame(422);
        self::assertArrayHasKey('username', $response['violations'] ?? []);
        self::assertArrayHasKey('password', $response['violations'] ?? []);
    }

    public function testLoginAndLogout(): void
    {
        $this->registerAs('anette', 'correct horse');
        $this->logout();
        $this->json('GET', '/api/me');
        self::assertResponseStatusCodeSame(401);

        $user = $this->json('POST', '/api/login', ['username' => 'anette', 'password' => 'correct horse']);
        self::assertResponseIsSuccessful();
        self::assertSame('anette', $user['username'] ?? null);

        $this->logout();
        $this->json('GET', '/api/me');
        self::assertResponseStatusCodeSame(401);
    }

    public function testRejectsAWrongPassword(): void
    {
        $this->registerAs('anette', 'correct horse');
        $this->logout();

        $this->json('POST', '/api/login', ['username' => 'anette', 'password' => 'wrong horse']);

        self::assertResponseStatusCodeSame(401);
    }

    public function testAnonymousUsersGetJson401(): void
    {
        $response = $this->json('GET', '/api/todos');

        self::assertResponseStatusCodeSame(401);
        self::assertSame('Authentication required.', $response['error'] ?? null);
    }
}
