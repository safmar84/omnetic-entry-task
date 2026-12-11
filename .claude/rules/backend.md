---
paths:
  - 'backend/**'
  - 'compose.yaml'
---

# Backend rules

The backend lives in `backend/`: PHP 8.5, Symfony 7.4 LTS, PostgreSQL 18, served by FrankenPHP.
These rules grow with each step and record only what has been decided.

## Running things

Everything runs in Docker, from the repository root:

- `docker compose up -d` - start the backend and the database
- `docker compose exec backend php bin/phpunit` - run the tests
- `docker compose exec backend php bin/console <command>` - Symfony console
- `docker compose exec backend composer require <package>` - add a package

Add a package only when the current step needs it. Commit `composer.json`, `composer.lock`
and `symfony.lock` together.

## Code

- Every PHP file starts with `declare(strict_types=1);`.
- Classes are `final` unless they are designed to be extended. Doctrine entities are not `final`
  (Doctrine extends them with proxies).
- One controller class per action: `__invoke()` with a `#[Route]` attribute under `/api`
  that lists its HTTP `methods` explicitly. Controllers do not extend `AbstractController`.
- Request bodies map to validated classes in `src/Request/` with `#[MapRequestPayload]`.
- Responses are JSON built by the classes in `src/View/`.
- Errors under `/api` have one shape: `{"error": "...", "violations": {"field": ["message"]}}`.
- POST, PATCH and DELETE under `/api` need `X-Requested-With: XMLHttpRequest` (CSRF, see
  `CsrfHeaderListener`); tests send it through `ApiTestCase::json()`.
- Every todo query is scoped to the logged-in user (`TodoRepository::find*OwnedBy`).
- Schema changes go through a Doctrine migration in `migrations/`.
- Every new or changed endpoint is documented in `public/openapi.yaml`; `OpenApiTest` checks it.

## Tests

- Every endpoint has a `WebTestCase` test for the success path and for each rejected case.
- A change is done only when the tests pass in Docker.

## Files not to touch

- `.env*` files may hold secrets: do not create or change them, ask the human.
- `config/reference.php` is generated and ignored by git; `vendor/` and `var/` too.
