<?php

declare(strict_types=1);

namespace App\Controller\Auth;

use App\Entity\User;
use App\View\UserView;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * Lets the frontend find out who is logged in when the page loads.
 */
final class MeController
{
    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function __invoke(#[CurrentUser] User $user): JsonResponse
    {
        return new JsonResponse(UserView::from($user));
    }
}
