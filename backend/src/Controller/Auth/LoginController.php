<?php

declare(strict_types=1);

namespace App\Controller\Auth;

use App\Entity\User;
use App\View\UserView;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * The firewall's json_login checks the credentials before this runs.
 * Wrong credentials never reach it: the firewall answers 401 itself.
 */
final class LoginController
{
    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function __invoke(#[CurrentUser] ?User $user): JsonResponse
    {
        if (null === $user) {
            return new JsonResponse(['error' => 'Send username and password as JSON.'], Response::HTTP_UNAUTHORIZED);
        }

        return new JsonResponse(UserView::from($user));
    }
}
