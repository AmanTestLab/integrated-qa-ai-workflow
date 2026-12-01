# Current project: SecureBank

Project layer. This file holds the facts about the app under test that change how tests are written. CLAUDE.md imports it, so every session and agent sees it. Settings (URL, users, Jira) are in `qa-project.env`, not here. `qa-framework-setup` writes this file for a new project from its exploration report; keep it short and observed.

- App: the SecureBank demo, a QA playground bank (`BASE_URL`). This repository contains no application code.
- Data: the app keeps all its data in the browser (`localStorage`, key `CLIENT_STATE_KEY`), not on a server. Its only server call is the session check, `GET /api/auth/get-session`. Business rules are checked in the UI and read through the `appState` fixture (`api/BankStateApi.ts`).
- Selectors: the app exposes `data-testid` attributes on most controls. Prefer them.
- State: each test context starts from the saved seed session, so balances can be asserted exactly.
- Sign-in: username and password form at `LOGIN_PATH`; success lands on `HOME_PATH` (the dashboard). Test users are published on the login page.
- Roles: `standard` (saved session), plus `locked_user` for negative sign-in.
