<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\Validator\ConstraintViolationListInterface;
use Symfony\Component\Validator\Exception\ValidationFailedException;

/**
 * Turns every error under /api into the same JSON shape:
 * {"error": "...", "violations": {"field": ["message"]}}.
 */
final class ApiExceptionSubscriber
{
    #[AsEventListener]
    public function onException(ExceptionEvent $event): void
    {
        if (!str_starts_with($event->getRequest()->getPathInfo(), '/api/')) {
            return;
        }

        $exception = $event->getThrowable();
        if (!$exception instanceof HttpExceptionInterface) {
            // Unexpected errors keep Symfony's handling: a debug page in dev, a plain 500 otherwise.
            return;
        }

        $body = ['error' => $exception->getMessage()];
        $previous = $exception->getPrevious();
        if ($previous instanceof ValidationFailedException) {
            $body['error'] = 'Validation failed.';
            $body['violations'] = self::violations($previous->getViolations());
        }

        $event->setResponse(new JsonResponse($body, $exception->getStatusCode(), $exception->getHeaders()));
    }

    /**
     * @return array<string, list<string>>
     */
    public static function violations(ConstraintViolationListInterface $list): array
    {
        $violations = [];
        foreach ($list as $violation) {
            $violations[$violation->getPropertyPath()][] = (string) $violation->getMessage();
        }

        return $violations;
    }
}
