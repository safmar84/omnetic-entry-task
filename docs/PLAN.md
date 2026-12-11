# Plan

Work is split into small steps. Each step is reviewed and discussed before it is committed.
Commit subjects end with the number of the decision they implement (for example `[1.3]`),
matching [DECISIONS.md](./DECISIONS.md).

## Steps

- [x] **0. Scaffold review and fixes**
  - Plan, decision log, agent instructions.
  - Done when: lint, format, types, tests and build pass.

### Backend

- [x] **1. Docker and Symfony skeleton**
  - `/api/health`, backend agent rules.
  - Done when: `docker compose up` answers the health check.
- [x] **2. Backend API**
  - Users, cookie session auth, todos with keys, ownership, tests, OpenAPI.
  - Done when: the backend tests pass in Docker.

### Frontend

- [ ] **3. Frontend** (in progress)
  - Login, register, list with quick actions, detail, create and edit, against the API.
  - Done when: the app works end to end against `docker compose up`.

### Finish

- [ ] **4. Submission**
  - README, decisions, check on a clean clone.
  - Done when: the submission checklist in `README.md` passes.

## Notes

- The deadline left about 90 minutes after step 1, so steps 2 to 13 of the first plan were merged
  into the three steps above. What was cut is listed in `README.md` under "What I would do next".
