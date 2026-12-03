import { ThemeProvider, CssBaseline } from '@mui/material'
import theme from '../../src/theme/theme'
import DeckFormDialog from '../../src/components/DeckFormDialog'

function mountDialog(props) {
  cy.mount(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DeckFormDialog {...props} />
    </ThemeProvider>
  )
}

describe('DeckFormDialog', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders in create mode with empty fields', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.contains('Create New Deck').should('be.visible')
    cy.findByLabelText('Deck Title', { exact: false }).should('have.value', '')
    cy.findByLabelText('Description (optional)').should('have.value', '')
    cy.contains('button', 'Create Deck').should('be.visible')
  })

  it('renders in edit mode pre-filled with the initial data', () => {
    const initialData = { title: 'Spanish Vocabulary', description: 'Basic words and phrases' }
    mountDialog({ open: true, initialData, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.contains('Edit Deck').should('be.visible')
    cy.findByLabelText('Deck Title', { exact: false }).should('have.value', initialData.title)
    cy.findByLabelText('Description (optional)').should('have.value', initialData.description)
    cy.contains('button', 'Save Changes').should('be.visible')
  })

  it('rejects a title shorter than 2 characters', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Deck Title', { exact: false }).type('A')
    cy.contains('button', 'Create Deck').click()

    cy.contains('Title must be at least 2 characters.').should('be.visible')
  })

  it('treats a whitespace-only title as empty', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Deck Title', { exact: false }).type('   ')
    cy.contains('button', 'Create Deck').click()

    cy.contains('Title must be at least 2 characters.').should('be.visible')
  })

  it('rejects a title longer than 60 characters', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Deck Title', { exact: false }).type('A'.repeat(61))
    cy.contains('button', 'Create Deck').click()

    cy.contains('Title must be 60 characters or fewer.').should('be.visible')
  })

  it('rejects a description longer than 160 characters', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Deck Title', { exact: false }).type('Valid Deck Title')
    cy.findByLabelText('Description (optional)').type('A'.repeat(161))
    cy.contains('button', 'Create Deck').click()

    cy.contains('Description must be 160 characters or fewer.').should('be.visible')
  })

  it('submits the entered values when valid', () => {
    const onSubmit = cy.stub().as('onSubmit')
    mountDialog({ open: true, onClose: cy.stub(), onSubmit })

    cy.findByLabelText('Deck Title', { exact: false }).type('Spanish Vocabulary')
    cy.findByLabelText('Description (optional)').type('Basic words and phrases')
    cy.contains('button', 'Create Deck').click()

    cy.get('@onSubmit').should('have.been.calledWith', {
      title: 'Spanish Vocabulary',
      description: 'Basic words and phrases',
    })
  })

  it('closes on cancel', () => {
    const onClose = cy.stub().as('onClose')
    mountDialog({ open: true, onClose, onSubmit: cy.stub() })

    cy.contains('button', 'Cancel').click()

    cy.get('@onClose').should('have.been.calledOnce')
  })
})
