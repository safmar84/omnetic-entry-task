<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Logs the user out after a period of inactivity.
 *
 * PHP's own session cleanup runs only now and then, so an idle session could live
 * much longer than configured. This check runs on every request instead: it reads
 * when the session was last used and drops it if that is too long ago. The firewall
 * then sees no user and answers 401.
 */
final class SessionIdleTimeoutListener
{
    public function __construct(
        #[Autowire('%app.session.idle_timeout%')]
        private readonly int $idleTimeout,
    ) {
    }

    // After the session is attached to the request (128), before the firewall (8).
    #[AsEventListener(event: KernelEvents::REQUEST, priority: 16)]
    public function onRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();
        if (!$event->isMainRequest() || !$request->hasPreviousSession()) {
            return;
        }

        $session = $request->getSession();
        $session->start();
        if (time() - $session->getMetadataBag()->getLastUsed() > $this->idleTimeout) {
            $session->invalidate();
        }
    }
}
