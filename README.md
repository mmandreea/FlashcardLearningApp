# Flashcard Learning App

## Purpose

This app helps you create and study flashcard decks using active recall instead of passive re-reading. You build decks of question/answer cards, review them one at a time, and rate your own confidence on each — cards you mark "needs practice" are prioritized at the start of your next session. It is a single-user, client-only app with no backend: everything is stored in the browser.

## Main Features

- Create, edit, delete, and search flashcard decks (title + description).
- Create, edit, delete, and search individual cards (front/back) within a deck.
- Import a set of bundled starter decks (React Fundamentals, Web Accessibility) with duplicate-import protection.
- Run a study session that shows one card at a time, with a "Reveal Answer" step before rating.
- Rate each card as "Needs practice" or "Got it" (also supports keyboard shortcuts: Space to reveal, `1`/`2` to rate).
- Cards marked "Needs practice" are sorted to the front of the queue in the next session.
- Session summary screen showing known/total score and a "Study Needs Practice Cards" or "Restart Full Deck" option.
- Per-deck history of the last 5 study session scores.
- Form validation (title/description/front/back length limits) with inline error messages.
- Confirmation dialogs before deleting a deck or a card.
- Responsive layout: the deck grid goes from 1 to 2 to 3 columns, header buttons and the study rating buttons stack vertically on small screens, and padding and study page heading sizes shrink on mobile.

## Setup Instructions

### Prerequisites

- Node.js (a current LTS version)
- npm

### Installation

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`) — open it in a browser.

## Available Scripts

Defined in `package.json`:

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `vite` | Starts the Vite dev server with hot module reload. |
| `build` | `vite build` | Builds a production bundle into `dist/`. |
| `lint` | `eslint .` | Runs ESLint over the project. |
| `preview` | `vite preview` | Serves the production build locally for a final check. |
| `cy:open` | `cypress open` | Opens the Cypress app, where you can pick Component Testing and run specs interactively. |
| `cy:run` | `cypress run` | Runs Cypress headlessly. Add `-- --component` to run the component tests (see Testing below). |

## Testing

The project uses Cypress component testing with the Vite dev server (configured in `cypress.config.js`) and `@testing-library/cypress` for label-based queries. Specs live in `cypress/component/`.

To run them interactively:

```bash
npm run cy:open
```

Choose **Component Testing**, pick a browser, then click a spec.

To run them all headlessly in the terminal:

```bash
npm run cy:run -- --component
```

`cy:run` on its own starts Cypress in e2e mode, and there are no e2e specs in the project, so the `--component` flag is needed.

What the specs cover:

- **`DeckFormDialog.cy.jsx`**: create and edit modes (empty vs pre-filled fields), title length limits (under 2, whitespace-only, over 60), description over 160 characters, submitting valid values, and Cancel.
- **`CardFormDialog.cy.jsx`**: create and edit modes, required front/back, the 300-character limit on each side, submitting valid values, and Cancel.
- **`DashboardPage.cy.jsx`**: the empty state, importing starter decks without duplicates, search with the no-match state and Clear Search, opening the create/edit dialogs, and deleting a deck through the confirmation dialog.
- **`StudySessionPage.cy.jsx`**: card prompt and progress text, "needs practice" cards shown first, revealing by button and by Space, rating by button and by the `1`/`2` keys, and the summary screen after the last card.

Each test clears `localStorage` first, and the components are mounted inside the app's MUI theme (plus `MemoryRouter` and `DeckProvider` for the page tests). The study session tests seed a small deck directly into `localStorage`.

## Screenshots

### Desktop

![Dashboard on desktop](docs/screenshots/desktop-dashboard.png)

![Study session on desktop](docs/screenshots/desktop-study-session.png)

### Mobile

![Dashboard on mobile](screenshots/mobile-dashboard.png)
![Deck detail on mobile](screenshots/mobile-deck-detail.png)
![Study session on mobile](screenshots/mobile-study-session.png)

### Cypress component tests

![Cypress component test results](docs/screenshots/cypress-results-CardFormDialog.png)
![Cypress component test results](docs/screenshots/cypress-results-DashboardPage.png)
![Cypress component test results](docs/screenshots/cypress-results-DeckFormDialog.png)
![Cypress component test results](docs/screenshots/cypress-results-StudySessionPage.png)

## Data Source

All data is static or local — there is no API and no database.

- **Starter decks**: hardcoded in `src/data/starterDecks.json`, imported into the app once via the "Import Starter Decks" action.
- **User data** (decks, cards, scores): stored in the browser's `localStorage` under the key `flashcard_app_decks_v1`, managed by the `useLocalStorage` hook (`src/hooks/useLocalStorage.js`) and exposed through `DeckContext` (`src/context/DeckContext.jsx`).
- Data never leaves the browser and is not synced across devices or browsers.

## Known Limitations

- No backend, accounts, or authentication — all data lives in one browser's `localStorage` and is lost if it's cleared, and isn't shared across devices.
- No backup/export or import of user-created decks (only the bundled starter decks can be imported).
- `localStorage` read/write errors are caught and surfaced as an on-screen message, but there is no retry or fallback storage.
- Automated tests are component tests only, and there are no end-to-end specs. `DeckDetailPage`, `SessionSummary`, `ConfirmDialog`, and `NotFoundPage` don't have specs of their own and are still checked by hand.
- `eslint .` currently reports pre-existing errors (`react-hooks/set-state-in-effect` in `useLocalStorage.js`, `CardFormDialog.jsx`, `DeckFormDialog.jsx`; `react-refresh/only-export-components` in `DeckContext.jsx`).
- Study session state (current position, reveal state) is kept only in memory; refreshing the page during a session loses progress.
- No pagination or virtualization — deck/card lists render in full, which could become slow with very large decks.
