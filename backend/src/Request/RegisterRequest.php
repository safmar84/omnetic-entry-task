<?php

declare(strict_types=1);

namespace App\Request;

use Symfony\Component\Validator\Constraints as Assert;

final class RegisterRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(min: 3, max: 32)]
        #[Assert\Regex('/^[A-Za-z0-9_.-]+$/', message: 'Use only letters, digits, dots, dashes and underscores.')]
        public readonly string $username = '',
        #[Assert\NotBlank]
        #[Assert\Length(min: 8, max: 4096)]
        public readonly string $password = '',
    ) {
    }
}
