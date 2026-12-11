<?php

declare(strict_types=1);

namespace App\Controller\Auth;

use App\Entity\User;
use App\Repository\UserRepository;
use App\Request\RegisterRequest;
use App\View\UserView;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Creates an account and logs the new user in, as the prototype does after registration.
 */
final class RegisterController
{
    public function __construct(
        private readonly UserRepository $users,
        private readonly EntityManagerInterface $entityManager,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly Security $security,
    ) {
    }

    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function __invoke(#[MapRequestPayload] RegisterRequest $request): JsonResponse
    {
        if ($this->users->existsByUsername($request->username)) {
            return self::usernameTaken();
        }

        $user = new User($request->username);
        $user->setPassword($this->passwordHasher->hashPassword($user, $request->password));

        try {
            $this->entityManager->persist($user);
            $this->entityManager->flush();
        } catch (UniqueConstraintViolationException) {
            // Another request registered the same name between the check and the insert.
            return self::usernameTaken();
        }

        $this->security->login($user, 'json_login', 'main');

        return new JsonResponse(UserView::from($user), Response::HTTP_CREATED);
    }

    private static function usernameTaken(): JsonResponse
    {
        return new JsonResponse(
            ['error' => 'Validation failed.', 'violations' => ['username' => ['This username is already taken.']]],
            Response::HTTP_UNPROCESSABLE_ENTITY,
        );
    }
}
