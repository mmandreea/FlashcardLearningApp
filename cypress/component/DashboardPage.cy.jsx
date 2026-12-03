import { ThemeProvider, CssBaseline } from '@mui/material'
import { MemoryRouter } from 'react-router-dom'
import theme from '../../src/theme/theme'
import { DeckProvider } from '../../src/context/DeckContext'
import DashboardPage from '../../src/pages/DashboardPage'

function mountDashboard() {
  cy.mount(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter>
        <DeckProvider>
          <DashboardPage />
        </DeckProvider>
      </MemoryRouter>
    </ThemeProvider>
  )
}

function importStarterDecks() {
  cy.contains('button', 'Import Starter Decks').first().click()
}

describe('DashboardPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the empty state when no decks exist', () => {
    mountDashboard()

    cy.contains('No decks yet').should('be.visible')
    cy.contains('button', 'Import Starter Decks').should('be.visible')
  })

  it('imports starter decks without duplicating them', () => {
    mountDashboard()

    importStarterDecks()
    cy.contains('React Fundamentals').should('be.visible')
    cy.contains('Web Accessibility').should('be.visible')
    cy.get('h2').should('have.length', 2)

    importStarterDecks()
    cy.contains('Starter decks are already in your library.').should('be.visible')
    cy.get('h2').should('have.length', 2)
  })

  it('filters decks via search, including the no-match state', () => {
    mountDashboard()
    importStarterDecks()

    cy.findByLabelText('Search decks').type('React')
    cy.contains('React Fundamentals').should('be.visible')
    cy.contains('Web Accessibility').should('not.exist')

    cy.findByLabelText('Search decks').clear().type('no such deck')
    cy.contains('No matching decks').should('be.visible')

    cy.contains('button', 'Clear Search').click()
    cy.contains('React Fundamentals').should('be.visible')
    cy.contains('Web Accessibility').should('be.visible')
  })

  it('opens the create deck dialog', () => {
    mountDashboard()

    cy.contains('button', 'New Deck').click()

    cy.contains('Create New Deck').should('be.visible')
  })

  it('opens the edit deck dialog pre-filled with the deck', () => {
    mountDashboard()
    importStarterDecks()

    cy.findByLabelText('Edit deck React Fundamentals').click()

    cy.contains('Edit Deck').should('be.visible')
    cy.findByLabelText('Deck Title', { exact: false }).should('have.value', 'React Fundamentals')
  })

  it('opens the delete confirmation dialog and removes the deck on confirm', () => {
    mountDashboard()
    importStarterDecks()

    cy.findByLabelText('Delete deck React Fundamentals').click()

    cy.contains('Delete Deck').should('be.visible')
    cy.contains('Are you sure you want to delete "React Fundamentals"').should('be.visible')

    cy.contains('button', 'Delete').click()
    cy.contains('React Fundamentals').should('not.exist')
  })
})
