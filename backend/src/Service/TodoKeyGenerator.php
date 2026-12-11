<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\User;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Hands out Jira-like keys (ZEN00001, ZEN00002, ...) per user, in application code.
 *
 * The counter lives on the user row. Locking that row makes concurrent requests
 * of the same user wait for each other, so no number is used twice.
 */
final class TodoKeyGenerator
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        #[Autowire('%app.todo_key.prefix%')]
        private readonly string $prefix,
        #[Autowire('%app.todo_key.digits%')]
        private readonly int $digits,
    ) {
    }

    /**
     * Must run inside a transaction: the lock is held until it commits.
     */
    public function next(User $owner): string
    {
        // SELECT ... FOR UPDATE, and reload the counter in case another request changed it.
        $this->entityManager->refresh($owner, LockMode::PESSIMISTIC_WRITE);

        return sprintf('%s%0*d', $this->prefix, $this->digits, $owner->takeNextTodoNumber());
    }
}
