# Plan

Work is split into small steps. Each step is reviewed and discussed before it is committed.
Commit subjects end with the number of the decision they implement (for example `[1.3]`),
matching [DECISIONS.md](./DECISIONS.md).

## Steps

- [x] **0. Scaffold review and fixes**
  - Plan, decision log, agent instructions.
  - Done when: lint, format, types, tests and build pass.

### Backend

- [ ] **1. Docker and Symfony skeleton** (in progress)
  - `/api/health`, backend agent rules.
  - Done when: `docker compose up` answers the health check.
- [ ] **2. User entity**
  - First migration.
  - Done when: the table exists in the database.
- [ ] **3. Registration**
  - Done when: a user is stored with a hashed password.
- [ ] **4. Login and logout**
  - CSRF protection.
  - Done when: the session cookie works and a foreign origin is rejected.
- [ ] **5. Todo entity and key generator**
  - Done when: a deleted key is never reused.
- [ ] **6. Todo API**
  - CRUD, done/undone, restoring a deleted todo, demo account, `add-endpoint` skill.
  - Done when: another user's todo returns 404 and a restored todo keeps its key.
- [ ] **7. Backend tests**
  - PHPStan, concurrency test.
  - Done when: 50 parallel requests create 50 unique keys.
- [ ] **8. Check evaluation**
  - Planted bugs run against tests and AI review.
  - Done when: one command reports what each check caught.
- [ ] **9. OpenAPI schema**
  - Done when: the schema matches the API.

### Frontend

- [ ] **10. Architecture and data layer**
  - Feature-Sliced Design with enforced import boundaries, routing, RTK Query.
  - Types from OpenAPI, CSS Modules, frontend agent rules, `add-feature-slice` skill.
  - Done when: the frontend loads data from the API.
- [ ] **11. Screens**
  - Links like `/todos/ZEN00001`, undo after delete, `check-against-prototype` skill.
  - Done when: the screens match the prototype.
- [ ] **12. States and feedback**
  - Loading and error states, optimistic updates, Jest tests.
  - Done when: a failed change is rolled back in the UI.

### Finish

- [ ] **13. Submission**
  - README, final `AGENTS.md`, check on a clean clone.
  - Done when: the submission checklist in `README.md` passes.

## Notes

- Step 8 gets one more planted bug after step 10: a frontend import that breaks
  the layer boundaries.
- If time runs short, cut in this order: optimistic updates, undo after delete.
  Step 8 stays.
