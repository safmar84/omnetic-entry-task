---
name: add-endpoint
description: Add or change an endpoint of the Zentask API in backend/ (Symfony). Use when a task needs a new route, a new field in a request or response, or a change in what an endpoint accepts or returns.
---

# Add or change an API endpoint

The conventions are in `.claude/rules/backend.md`; this is the order of work. Copy the shape of the
closest existing endpoint instead of inventing a new one: `src/Controller/Todo/UpdateTodoController.php`
for a change of a todo, `CreateTodoController.php` for a create, `ListTodosController.php` for a list.

## Steps

1. **Agree on the contract first.** Write down the method, the path, the request body, the response
   and every error status (400, 401, 403, 404, 422) and show it before writing code, unless the task
   already states it.
2. **Data.** If the entity changes, change it in `src/Entity/` and generate a migration:
   `docker compose exec backend php bin/console doctrine:migrations:diff`. Read the generated
   migration and remove anything unrelated to the change.
3. **Request.** A `final` class in `src/Request/` with `readonly` constructor properties and
   `Assert` constraints. For a partial update, `null` means "not sent" (see `UpdateTodoRequest`).
4. **Controller.** One `final` class per action in `src/Controller/<Area>/`, `__invoke()` with
   `#[Route('/api/...', name: 'api_...', methods: [...])]`. Get the user with `#[CurrentUser]`, the
   body with `#[MapRequestPayload]`. Load todos only through `TodoRepository::find*OwnedBy()`;
   a missing or foreign todo throws `NotFoundHttpException` (404, never 403).
5. **Response.** Build it with a class in `src/View/`. Add a field to `TodoView` or `UserView` rather
   than returning an entity.
6. **OpenAPI.** Document the endpoint, its body, response and errors in `public/openapi.yaml`.
   `OpenApiTest` fails when a route is missing there.
7. **Tests** in `tests/Api/`, extending `ApiTestCase` (its `json()` sends the CSRF header):
   - the success path, with the full response body asserted;
   - each validation error (422 with the field in `violations`);
   - not logged in (401);
   - another user's todo (404), registering a second user with `registerAs()`.

   No CSRF case per endpoint: `CsrfTest` covers every POST, PATCH and DELETE under `/api`.

8. **Run** `docker compose exec backend php bin/phpunit` and read the result. The change is done
   only when it passes.
9. **Frontend.** If the frontend uses the endpoint, continue with the `add-feature-slice` skill.

## Do not

- Do not extend `AbstractController`, return entities, or query todos without the owner.
- Do not add a package for something Symfony already does; ask first if one seems needed.
