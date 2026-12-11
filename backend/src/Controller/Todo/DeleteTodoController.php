<?php

declare(strict_types=1);

namespace App\Controller\Todo;

use App\Entity\User;
use App\Repository\TodoRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * Deleting a todo does not free its key: the user's counter keeps its value.
 */
final class DeleteTodoController
{
    public function __construct(
        private readonly TodoRepository $todos,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('/api/todos/{key}', name: 'api_todos_delete', methods: ['DELETE'])]
    public function __invoke(#[CurrentUser] User $user, string $key): Response
    {
        $todo = $this->todos->findOneOwnedBy($user, $key) ?? throw new NotFoundHttpException('Todo not found.');

        $this->entityManager->remove($todo);
        $this->entityManager->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }
}
