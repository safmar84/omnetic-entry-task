<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Todo;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * Every query is scoped to an owner, so one user can never reach another user's todo.
 *
 * @extends ServiceEntityRepository<Todo>
 */
final class TodoRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Todo::class);
    }

    /**
     * @return list<Todo>
     */
    public function findAllOwnedBy(User $owner): array
    {
        return $this->findBy(['owner' => $owner], ['id' => 'ASC']);
    }

    public function findOneOwnedBy(User $owner, string $key): ?Todo
    {
        return $this->findOneBy(['owner' => $owner, 'key' => $key]);
    }
}
