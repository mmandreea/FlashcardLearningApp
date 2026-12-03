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
- Responsive layout (Material UI grid breakpoints for the deck list).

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

## Data Source

All data is static or local — there is no API and no database.

- **Starter decks**: hardcoded in `src/data/starterDecks.json`, imported into the app once via the "Import Starter Decks" action.
- **User data** (decks, cards, scores): stored in the browser's `localStorage` under the key `flashcard_app_decks_v1`, managed by the `useLocalStorage` hook (`src/hooks/useLocalStorage.js`) and exposed through `DeckContext` (`src/context/DeckContext.jsx`).
- Data never leaves the browser and is not synced across devices or browsers.

## Known Limitations

- No backend, accounts, or authentication — all data lives in one browser's `localStorage` and is lost if it's cleared, and isn't shared across devices.
- No backup/export or import of user-created decks (only the bundled starter decks can be imported).
- `localStorage` read/write errors are caught and surfaced as an on-screen message, but there is no retry or fallback storage.
- No automated tests exist in the repository.
- `eslint .` currently reports pre-existing errors (`react-hooks/set-state-in-effect` in `useLocalStorage.js`, `CardFormDialog.jsx`, `DeckFormDialog.jsx`; `react-refresh/only-export-components` in `DeckContext.jsx`).
- Study session state (current position, reveal state) is kept only in memory; refreshing the page during a session loses progress.
- No pagination or virtualization — deck/card lists render in full, which could become slow with very large decks.
