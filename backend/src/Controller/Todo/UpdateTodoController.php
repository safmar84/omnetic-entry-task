<?php

declare(strict_types=1);

namespace App\Controller\Todo;

use App\Entity\User;
use App\Repository\TodoRepository;
use App\Request\UpdateTodoRequest;
use App\View\TodoView;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class UpdateTodoController
{
    public function __construct(
        private readonly TodoRepository $todos,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('/api/todos/{key}', name: 'api_todos_update', methods: ['PATCH'])]
    public function __invoke(#[CurrentUser] User $user, string $key, #[MapRequestPayload] UpdateTodoRequest $request): JsonResponse
    {
        $todo = $this->todos->findOneOwnedBy($user, $key) ?? throw new NotFoundHttpException('Todo not found.');

        if (null !== $request->title) {
            $todo->rename(trim($request->title));
        }
        if (null !== $request->description) {
            $description = trim($request->description);
            $todo->describe('' === $description ? null : $description);
        }
        if (null !== $request->completed) {
            $todo->markCompleted($request->completed);
        }
        $this->entityManager->flush();

        return new JsonResponse(TodoView::from($todo));
    }
}
