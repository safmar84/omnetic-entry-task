<?php

declare(strict_types=1);

namespace App\Request;

use Symfony\Component\Validator\Constraints as Assert;

final class CreateTodoRequest
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: 255)]
        public readonly string $title = '',
        #[Assert\Length(max: 10000)]
        public readonly ?string $description = null,
    ) {
    }
}
