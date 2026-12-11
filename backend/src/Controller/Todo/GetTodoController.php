<?php

declare(strict_types=1);

namespace App\Controller\Todo;

use App\Entity\User;
use App\Repository\TodoRepository;
use App\View\TodoView;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class GetTodoController
{
    public function __construct(private readonly TodoRepository $todos)
    {
    }

    #[Route('/api/todos/{key}', name: 'api_todos_get', methods: ['GET'])]
    public function __invoke(#[CurrentUser] User $user, string $key): JsonResponse
    {
        $todo = $this->todos->findOneOwnedBy($user, $key) ?? throw new NotFoundHttpException('Todo not found.');

        return new JsonResponse(TodoView::from($todo));
    }
}
