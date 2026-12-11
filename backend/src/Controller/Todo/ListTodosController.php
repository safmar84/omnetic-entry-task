<?php

declare(strict_types=1);

namespace App\Controller\Todo;

use App\Entity\User;
use App\Repository\TodoRepository;
use App\View\TodoView;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class ListTodosController
{
    public function __construct(private readonly TodoRepository $todos)
    {
    }

    #[Route('/api/todos', name: 'api_todos_list', methods: ['GET'])]
    public function __invoke(#[CurrentUser] User $user): JsonResponse
    {
        return new JsonResponse(array_map(TodoView::from(...), $this->todos->findAllOwnedBy($user)));
    }
}
