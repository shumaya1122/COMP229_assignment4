describe('Project form page', () => {
  beforeEach(() => {
    cy.intercept('POST', '/api/projects', {
      statusCode: 201,
      body: { _id: 'proj-1', title: 'Portfolio', message: 'created' },
    }).as('createProject')
  })

  it('blocks non-admin users with an admin-only message', () => {
    cy.visit('/#/project', {
      onBeforeLoad(win) {
        win.localStorage.setItem('role', 'user')
      },
    })

    cy.contains('Admin Only').should('be.visible')
    cy.contains('Please sign in as an admin to add projects.').should('be.visible')
    cy.get('input[name="title"]').should('not.exist')
  })

  it('renders the project form for an admin', () => {
    cy.visit('/#/project', {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'dummy-token')
        win.localStorage.setItem('role', 'admin')
      },
    })

    cy.contains('h2', 'Project Form').should('be.visible')
    cy.get('input[name="title"]').should('be.visible')
    cy.get('input[name="firstname"]').should('be.visible')
    cy.get('input[name="lastname"]').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="completion"]').should('be.visible')
    cy.get('textarea[name="description"]').should('be.visible')
    cy.contains('button', 'Add Project').should('be.visible')
  })

  it('shows validation errors for every required field', () => {
    cy.visit('/#/project', {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'dummy-token')
        win.localStorage.setItem('role', 'admin')
      },
    })

    cy.contains('button', 'Add Project').click()

    cy.contains('Title is required.').should('be.visible')
    cy.contains('First name is required.').should('be.visible')
    cy.contains('Last name is required.').should('be.visible')
    cy.contains('Email is required.').should('be.visible')
    cy.contains('Completion date is required.').should('be.visible')
    cy.contains('Description is required.').should('be.visible')
  })

  it('creates a project with the Bearer token and resets the form', () => {
    cy.visit('/#/project', {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'dummy-token')
        win.localStorage.setItem('role', 'admin')
      },
    })

    cy.get('input[name="title"]').type('Portfolio')
    cy.get('input[name="firstname"]').type('John')
    cy.get('input[name="lastname"]').type('Doe')
    cy.get('input[name="email"]').type('john@doe.com')
    cy.get('input[name="completion"]').type('2026-12-31')
    cy.get('textarea[name="description"]').type('A portfolio project')
    cy.contains('button', 'Add Project').click()

    cy.wait('@createProject').then((xhr) => {
      expect(xhr.request.headers.authorization).to.eq('Bearer dummy-token')
      expect(xhr.request.body.title).to.eq('Portfolio')
    })

    cy.get('input[name="title"]').should('have.value', '')
    cy.get('input[name="firstname"]').should('have.value', '')
  })

  it('clears the session and shows a session-expired error on 401', () => {
    cy.intercept('POST', '/api/projects', {
      statusCode: 401,
      body: { message: 'Invalid token' },
    }).as('createProjectFail')

    cy.visit('/#/project', {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'dummy-token')
        win.localStorage.setItem('role', 'admin')
      },
    })

    cy.get('input[name="title"]').type('Portfolio')
    cy.get('input[name="firstname"]').type('John')
    cy.get('input[name="lastname"]').type('Doe')
    cy.get('input[name="email"]').type('john@doe.com')
    cy.get('input[name="completion"]').type('2026-12-31')
    cy.get('textarea[name="description"]').type('A portfolio project')
    cy.contains('button', 'Add Project').click()

    cy.wait('@createProjectFail')
    cy.contains('Session expired').should('be.visible')
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('be.null')
    cy.window()
      .its('localStorage')
      .invoke('getItem', 'role')
      .should('be.null')
  })
})
