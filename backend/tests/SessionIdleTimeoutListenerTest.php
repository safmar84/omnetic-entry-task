<?php

declare(strict_types=1);

namespace App\Tests;

use App\EventSubscriber\SessionIdleTimeoutListener;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

final class SessionIdleTimeoutListenerTest extends TestCase
{
    public function testEndsASessionIdleForTooLong(): void
    {
        $session = $this->sessionLastUsedSecondsAgo(3601);

        $this->listen($session);

        self::assertFalse($session->has('_security_main'));
    }

    public function testKeepsARecentlyUsedSession(): void
    {
        $session = $this->sessionLastUsedSecondsAgo(3500);

        $this->listen($session);

        self::assertTrue($session->has('_security_main'));
    }

    private function sessionLastUsedSecondsAgo(int $seconds): Session
    {
        $storage = new MockArraySessionStorage();
        $storage->setSessionData([
            '_sf2_attributes' => ['_security_main' => 'serialized token'],
            '_sf2_meta' => ['u' => time() - $seconds, 'c' => time() - $seconds, 'l' => 0],
        ]);

        return new Session($storage);
    }

    private function listen(Session $session): void
    {
        $request = new Request();
        $request->cookies->set($session->getName(), 'session-id');
        $request->setSession($session);
        $kernel = $this->createStub(HttpKernelInterface::class);

        (new SessionIdleTimeoutListener(3600))->onRequest(
            new RequestEvent($kernel, $request, HttpKernelInterface::MAIN_REQUEST),
        );
    }
}
