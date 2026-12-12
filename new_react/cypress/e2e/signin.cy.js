describe('Sign In page', () => {
  const token = 'stub-token-123'

  beforeEach(() => {
    cy.intercept('POST', '/api/users/signin', {
      statusCode: 200,
      body: { message: 'Signed in successfully', token, role: 'admin' },
    }).as('signinRequest')

    cy.visit('/#/signin')
  })

  it('renders the sign-in form', () => {
    cy.contains('h1', 'Sign In').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
    cy.contains('button', 'Sign In').should('be.visible')
  })

  it('shows validation errors when submitted empty', () => {
    cy.contains('button', 'Sign In').click()

    cy.contains('Email is required.').should('be.visible')
    cy.contains('Password is required.').should('be.visible')
  })

  it('shows an error for an invalid email address', () => {
    cy.get('input[name="email"]').type('not-an-email')
    cy.contains('button', 'Sign In').click()

    cy.contains('Please enter a valid email address.').should('be.visible')
  })

  it('signs in successfully, stores the token, and shows the signed-in state', () => {
    cy.get('input[name="email"]').type('admin@portfolio.com')
    cy.get('input[name="password"]').type('secret123')
    cy.contains('button', 'Sign In').click()

    cy.wait('@signinRequest').its('request.body').should('deep.equal', {
      email: 'admin@portfolio.com',
      password: 'secret123',
    })

    cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('eq', token)

    cy.contains('Signed In Successfully').should('be.visible')
    cy.contains('admin@portfolio.com').should('be.visible')
    cy.contains('button', 'Sign Out').should('be.visible')
  })

  it('shows an error and does not store a token when sign-in fails (401)', () => {
    cy.intercept('POST', '/api/users/signin', {
      statusCode: 401,
      body: { message: 'Invalid email or password' },
    }).as('signinFail')

    cy.get('input[name="email"]').type('admin@portfolio.com')
    cy.get('input[name="password"]').type('wrong')
    cy.contains('button', 'Sign In').click()

    cy.wait('@signinFail')
    cy.contains('Invalid email or password').should('be.visible')
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('be.null')

    cy.contains('Signed In Successfully').should('not.exist')
  })

  it('signs out and clears the token', () => {
    cy.get('input[name="email"]').type('admin@portfolio.com')
    cy.get('input[name="password"]').type('secret123')
    cy.contains('button', 'Sign In').click()
    cy.wait('@signinRequest')
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('eq', token)

    cy.contains('button', 'Sign Out').click()
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('be.null')

    cy.contains('Signed In Successfully').should('not.exist')
  })
})
