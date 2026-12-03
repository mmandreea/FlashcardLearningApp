import { ThemeProvider, CssBaseline } from '@mui/material'
import theme from '../../src/theme/theme'
import CardFormDialog from '../../src/components/CardFormDialog'

function mountDialog(props) {
  cy.mount(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CardFormDialog {...props} />
    </ThemeProvider>
  )
}

describe('CardFormDialog', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders in create mode with empty fields', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.contains('Add New Card').should('be.visible')
    cy.findByLabelText('Front (Question / Term)', { exact: false }).should('have.value', '')
    cy.findByLabelText('Back (Answer / Definition)', { exact: false }).should('have.value', '')
    cy.contains('button', 'Add Card').should('be.visible')
  })

  it('renders in edit mode pre-filled with the initial data', () => {
    const initialData = {
      front: 'What is a closure?',
      back: 'A function bundled with its surrounding state.',
    }
    mountDialog({ open: true, initialData, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.contains('Edit Card').should('be.visible')
    cy.findByLabelText('Front (Question / Term)', { exact: false }).should('have.value', initialData.front)
    cy.findByLabelText('Back (Answer / Definition)', { exact: false }).should('have.value', initialData.back)
    cy.contains('button', 'Save Changes').should('be.visible')
  })

  it('requires both front and back', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.contains('button', 'Add Card').click()

    cy.contains('Front (question/prompt) is required.').should('be.visible')
    cy.contains('Back (answer) is required.').should('be.visible')
  })

  it('rejects a front longer than 300 characters', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Front (Question / Term)', { exact: false }).type('A'.repeat(301))
    cy.findByLabelText('Back (Answer / Definition)', { exact: false }).type('A valid answer')
    cy.contains('button', 'Add Card').click()

    cy.contains('Front must be 300 characters or fewer.').should('be.visible')
  })

  it('rejects a back longer than 300 characters', () => {
    mountDialog({ open: true, onClose: cy.stub(), onSubmit: cy.stub() })

    cy.findByLabelText('Front (Question / Term)', { exact: false }).type('A valid question')
    cy.findByLabelText('Back (Answer / Definition)', { exact: false }).type('A'.repeat(301))
    cy.contains('button', 'Add Card').click()

    cy.contains('Back must be 300 characters or fewer.').should('be.visible')
  })

  it('submits the entered values when valid', () => {
    const onSubmit = cy.stub().as('onSubmit')
    mountDialog({ open: true, onClose: cy.stub(), onSubmit })

    cy.findByLabelText('Front (Question / Term)', { exact: false }).type('What is a closure?')
    cy.findByLabelText('Back (Answer / Definition)', { exact: false }).type(
      'A function bundled with its surrounding state.'
    )
    cy.contains('button', 'Add Card').click()

    cy.get('@onSubmit').should('have.been.calledWith', {
      front: 'What is a closure?',
      back: 'A function bundled with its surrounding state.',
    })
  })

  it('closes on cancel', () => {
    const onClose = cy.stub().as('onClose')
    mountDialog({ open: true, onClose, onSubmit: cy.stub() })

    cy.contains('button', 'Cancel').click()

    cy.get('@onClose').should('have.been.calledOnce')
  })
})
