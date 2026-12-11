<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * CSRF protection with a custom request header (OWASP "custom request headers").
 *
 * Every request that changes data must carry "X-Requested-With: XMLHttpRequest".
 * A page on another site cannot add a custom header to a cross-site request
 * without a CORS preflight, and this API allows no cross-origin requests, so
 * such a request fails here before the firewall or a controller sees it.
 * Login and registration are covered too, which also stops login CSRF.
 */
final class CsrfHeaderListener
{
    public const HEADER = 'X-Requested-With';
    public const VALUE = 'XMLHttpRequest';

    // Before the firewall (8), so json_login on /api/login is protected as well.
    #[AsEventListener(event: KernelEvents::REQUEST, priority: 15)]
    public function onRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();
        if (!$event->isMainRequest()
            || !str_starts_with($request->getPathInfo(), '/api/')
            || $request->isMethodSafe()
        ) {
            return;
        }

        if (self::VALUE !== $request->headers->get(self::HEADER)) {
            $event->setResponse(new JsonResponse(
                ['error' => 'Missing the X-Requested-With: XMLHttpRequest header.'],
                Response::HTTP_FORBIDDEN,
            ));
        }
    }
}
