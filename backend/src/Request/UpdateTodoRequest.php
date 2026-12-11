<?php

declare(strict_types=1);

namespace App\Request;

use Symfony\Component\Validator\Constraints as Assert;

/**
 * Partial update: a field that is missing (null) stays as it is.
 * An empty description clears it.
 */
final class UpdateTodoRequest
{
    public function __construct(
        #[Assert\NotBlank(allowNull: true, normalizer: 'trim')]
        #[Assert\Length(max: 255)]
        public readonly ?string $title = null,
        #[Assert\Length(max: 10000)]
        public readonly ?string $description = null,
        public readonly ?bool $completed = null,
    ) {
    }
}
