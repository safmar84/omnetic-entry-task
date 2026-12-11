<?php

declare(strict_types=1);

namespace App\Controller\Todo;

use App\Entity\Todo;
use App\Entity\User;
use App\Request\CreateTodoRequest;
use App\Service\TodoKeyGenerator;
use App\View\TodoView;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class CreateTodoController
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly TodoKeyGenerator $keys,
    ) {
    }

    #[Route('/api/todos', name: 'api_todos_create', methods: ['POST'])]
    public function __invoke(#[CurrentUser] User $user, #[MapRequestPayload] CreateTodoRequest $request): JsonResponse
    {
        // One transaction: the key counter and the new todo are saved together or not at all.
        $todo = $this->entityManager->wrapInTransaction(function () use ($user, $request): Todo {
            $todo = new Todo($user, $this->keys->next($user), trim($request->title), self::blankToNull($request->description));
            $this->entityManager->persist($todo);

            return $todo;
        });

        return new JsonResponse(TodoView::from($todo), Response::HTTP_CREATED);
    }

    private static function blankToNull(?string $text): ?string
    {
        $text = null === $text ? null : trim($text);

        return '' === $text ? null : $text;
    }
}
