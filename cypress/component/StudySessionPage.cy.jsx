import { ThemeProvider, CssBaseline } from '@mui/material'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import theme from '../../src/theme/theme'
import { DeckProvider } from '../../src/context/DeckContext'
import StudySessionPage from '../../src/pages/StudySessionPage'

const deck = {
  id: 'deck-1',
  title: 'Capitals',
  description: 'World capitals',
  createdAt: new Date().toISOString(),
  recentScores: [],
  cards: [
    { id: 'card-1', front: 'Capital of France?', back: 'Paris', needsPractice: false },
    { id: 'card-2', front: 'Capital of Japan?', back: 'Tokyo', needsPractice: true },
    { id: 'card-3', front: 'Capital of Italy?', back: 'Rome', needsPractice: false },
  ],
}

function seedDeck() {
  window.localStorage.setItem('flashcard_app_decks_v1', JSON.stringify([deck]))
}

function mountStudySession() {
  cy.mount(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={[`/decks/${deck.id}/study`]}>
        <DeckProvider>
          <Routes>
            <Route path="/decks/:deckId/study" element={<StudySessionPage />} />
          </Routes>
        </DeckProvider>
      </MemoryRouter>
    </ThemeProvider>
  )
}

function reveal() {
  cy.contains('button', 'Reveal Answer').click()
}

describe('StudySessionPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('displays the current card prompt and progress', () => {
    seedDeck()
    mountStudySession()

    cy.contains('QUESTION').should('be.visible')
    cy.contains('Card 1 of 3').should('be.visible')
  })

  it('prioritizes needs-practice cards first', () => {
    seedDeck()
    mountStudySession()

    cy.contains('Capital of Japan?').should('be.visible')
    cy.contains('Capital of France?').should('not.exist')
  })

  it('reveals the answer on button click', () => {
    seedDeck()
    mountStudySession()

    reveal()

    cy.contains('Tokyo').should('be.visible')
  })

  it('reveals the answer on the Space key', () => {
    seedDeck()
    mountStudySession()

    cy.get('body').trigger('keydown', { code: 'Space', key: ' ', bubbles: true })

    cy.contains('Tokyo').should('be.visible')
  })

  it('rates a card via the rating buttons and advances to the next card', () => {
    seedDeck()
    mountStudySession()

    reveal()
    cy.contains('button', 'Got It (2)').click()

    cy.contains('Card 2 of 3').should('be.visible')
  })

  it('rates a card via the 1/2 keyboard shortcuts', () => {
    seedDeck()
    mountStudySession()

    reveal()
    cy.get('body').trigger('keydown', { key: '1', bubbles: true })

    cy.contains('Card 2 of 3').should('be.visible')
  })

  it('shows the session summary after the last card', () => {
    seedDeck()
    mountStudySession()

    reveal()
    cy.contains('button', 'Got It (2)').click()

    reveal()
    cy.contains('button', 'Got It (2)').click()

    reveal()
    cy.contains('button', 'Needs Practice (1)').click()

    cy.contains('Session Complete!').should('be.visible')
    cy.contains('2 / 3').should('be.visible')
    cy.contains('Study “Needs Practice” Cards (1)').should('be.visible')
  })
})
