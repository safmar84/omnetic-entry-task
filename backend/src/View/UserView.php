<?php

declare(strict_types=1);

namespace App\View;

use App\Entity\User;

/**
 * The JSON shape of a user, as documented in public/openapi.yaml.
 */
final class UserView
{
    /**
     * @return array{id: int|null, username: string}
     */
    public static function from(User $user): array
    {
        return ['id' => $user->getId(), 'username' => $user->getUsername()];
    }
}
