# Project Plan - Flashcard Learning App

## 1. Initial idea
- **Problem:** Flashcard studying solves the problem of passive learning and rapid forgetting by forcing your brain to actively retrieve information.
- **Intended users:** Students
- **Project goals:** Build a focused, responsive React application that supports deck/card management, guided study sessions with answer reveal and confidence ratings, prioritization of difficult cards, and local persistence.
- **Why this idea was selected:** Flashcards allow you to focus more on challenging topics while reviewing easier ones less frequently, optimizing your study efficiency.

## 2. Scope
- **Must-have features:**
  - Create, edit, delete, and search decks and cards.
  - Import starter decks from a bundled JSON file (preventing duplicate imports).
  - Run a study session one card at a time with Reveal and confidence rating (Needs practice vs Known).
  - Prioritize cards marked Needs practice at the start of a session.
  - Display a session summary and track recent scores per deck.
  - Persist all user changes in localStorage.
- **Optional features (if time allows):**
  - Filter a study session to review only cards marked Needs practice.
- **Deliberately left out:**
  - Authentication, user accounts, or custom backend.
  - Chat features.

## 3. User Journey
1. User lands on the **Dashboard (`/`)**, views existing decks, or clicks **Import Starter Decks** if the list is empty.
2. User searches for a deck or creates a new deck via a validated modal/form.
3. User opens a deck (**`/decks/:deckId`**) to view its cards, recent scores, and add/edit/delete individual cards.
4. User clicks **Start Study Session** (**`/decks/:deckId/study`**), where cards marked *Needs practice* appear first.
5. For each card, the user reads the prompt, reveals the answer, and rates their confidence.
6. At the end of the session, the user sees a **Session Summary** (score, count of cards needing practice) and can restart or return to the deck.

## 4. Application structure
I kept the routing simple with React Router: `/` for the dashboard, `/decks/:deckId` for a single deck, `/decks/:deckId/study` for a study session, and a catch-all for anything else. Everything sits under one `Layout` with a top app bar and an `<Outlet />`.

- `DashboardPage` — deck list, search, create/edit/delete, starter deck import, empty states.
- `DeckDetailPage` — cards for one deck, search, add/edit/delete, recent scores, link into a study session.
- `StudySessionPage` — the reveal/rate loop, progress bar, hands off to the summary at the end.
- `NotFoundPage` — plain 404 with a link home.

I pulled the repeated bits into their own components instead of duplicating markup: `DeckCard`, `DeckFormDialog`, `CardItem`, `CardFormDialog`, `ConfirmDialog`, `EmptyState`, `StudyCard`, `SessionSummary`.

For state, I didn't want a global store for something this small, so `DeckContext` (via `useDecks()`) is the only shared state — it holds the deck list and every CRUD/study action. The study session itself (current card, reveal flag, score) lives in its own `useReducer` inside `StudySessionPage`, since nothing else needs it.

## 5. Data model
Two shapes, nothing fancier than I need:

**Deck** — `id`, `title` (2-60 chars), `description` (optional, up to 160 chars), `createdAt`, `recentScores` (last 5, newest first), `cards`.

**Card** — `id`, `front` (required, up to 300 chars), `back` (required, up to 300 chars), `needsPractice`.

A deck owns its cards directly, no separate card collection — simplest thing that works at this scale. Example from one of my starter decks:
```json
{
  "id": "starter-react-fundamentals",
  "title": "React Fundamentals",
  "description": "Core concepts: state, hooks, props, and rendering.",
  "createdAt": "2026-11-25T10:00:00.000Z",
  "recentScores": [],
  "cards": [
    {
      "id": "starter-react-1",
      "front": "Why must React state updates be immutable?",
      "back": "React compares object references to detect changes and decide when to re-render components.",
      "needsPractice": true
    }
  ]
}
```
Validation, in the form dialogs before I let anything submit: deck title 2-60 chars, description optional up to 160, card front/back both required, up to 300 chars each.

## 6. Data source
No backend — didn't need one for this. I bundle two starter decks in a JSON file so there's something to study right away, and everything else lives in `localStorage` under one key, read and written through a small `useLocalStorage` hook.

Since the read is synchronous, right in the `useState` initializer, there's no real loading state to design for — the data's just there on first render. For errors (storage full, disabled, or corrupted), I catch them, log to console, and show a dismissible alert instead of letting the app crash with a blank screen.

## 7. Interface plan
I didn't sketch anything out beforehand — I went straight to building with Material UI and adjusted as I went. In hindsight a rough wireframe first would've saved me a couple of layout rethinks, so that's worth doing next time.

I leaned on `AppBar`, `Card`, `Dialog`, `TextField`, `Chip`, `Stack`, `Snackbar`/`Alert`, and `LinearProgress` for most of the UI. For the theme, I kept it close to MUI's defaults but locked in an indigo primary and teal secondary, tightened the border radius, and later flattened the cards and buttons so they rely on borders instead of shadows — it felt less like a stock demo that way.

Layout-wise: the deck grid goes 1/2/3 columns from mobile to desktop, header buttons stack on small screens and sit in a row on larger ones, and the study card and summary are capped at a fixed width and centered so they don't stretch awkwardly on big screens.

## 8. Accessibility plan
A few things I made a point of getting right:
- Space reveals the answer, 1/2 rates it, without stepping on normal tab/button focus.
- Every field has a real label, not just a placeholder.
- Headings follow the page structure (h1/h2 used consistently, not picked for size).
- Icon-only buttons get a proper `aria-label` naming what they act on, the answer reveal is announced via `aria-live`, and the confirm dialog is labelled properly.
- I didn't add any new colours, and status like "needs practice" always has a text label next to the colour, not just colour alone.
- Form errors show up as both a red border and helper text, so the problem isn't conveyed only through colour.

## 9. Testing plan
I haven't written automated tests for this yet, so this is my manual checklist — and the list I'd turn into real tests if I come back to this project.

Things I want to walk through every time I touch the app:
- Deck and card CRUD, including cancel/confirm on the delete dialogs.
- Search on both decks and cards, including the no-results state and clearing it.
- Importing starter decks twice and confirming nothing duplicates.
- A full study session end to end, for both "Got it" and "Needs practice", including the keyboard shortcuts.
- "Needs practice" cards showing up first on the next session.
- Both options on the session summary ("Study Needs Practice" vs "Restart Full Deck").
- Recent scores updating and staying capped at 5.

Edge cases I want to keep an eye on:
- An empty deck — study button disabled, empty state shown instead.
- Validation limits on every field.
- A bad deck/card ID in the URL — should show my error state, not crash.
- An unknown route — 404 page.
- localStorage failing — alert shown, app still usable.
- Resizing across breakpoints to make sure the grid and stacked buttons still hold up.

## 10. Task breakdown
Roughly how I worked through it:
1. Scaffold — Vite, MUI theme, folder structure, routes, layout shell.
2. Data layer — `useLocalStorage`, starter decks JSON, `DeckContext` with all the CRUD and scoring functions.
3. Dashboard — deck list, search, CRUD, starter import, empty states.
4. Deck detail — card list, search, CRUD, recent scores.
5. Study session — reducer, reveal/rate loop, keyboard shortcuts, prioritizing "needs practice" cards, summary screen.
6. README.
7. A UI pass to flatten shadows and tighten things up, without touching the colour palette.

## 11. Changes during development
A couple of things weren't in my original plan but made sense once I was actually building:
- I added keyboard shortcuts (Space to reveal, 1/2 to rate) while building the study session — clicking every single button felt slow once I was using it myself, and this made studying faster.
- I did a UI cleanup pass later on — flattening card shadows, removing button elevation, tightening the border radius — because the default MUI look felt too generic. Same colours throughout, just changed how the shapes read.
- Everything from my must-have list made it in, and so did the optional "study only the needs-practice cards" feature — it ended up as one of the options on the session summary screen.
- I stuck to leaving out accounts/auth and chat features, same as planned.

## 12. Completion evidence
- Desktop screenshots: _placeholder — add Dashboard, Deck Detail, Study Session, and Session Summary at desktop width._
- Mobile screenshots: _placeholder — same views at a mobile width (e.g. 375px), to show the stacked layout._
- How it compares to my plan: I built everything I set out to build, plus the optional feature. The only real additions along the way were the keyboard shortcuts and the later styling pass — nothing I planned got cut.