import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProjectForm from '../ProjectForm'

let fetchMock

beforeEach(() => {
  localStorage.clear()
  fetchMock = vi.fn()
  globalThis.fetch = fetchMock
})

afterEach(() => {
  cleanup()
  globalThis.fetch = undefined
  vi.restoreAllMocks()
})

const projectResponse = (body, { ok = true, status = 200 } = {}) =>
  Promise.resolve({ ok, status, json: async () => body })

const renderWithRole = (role) => {
  if (role) localStorage.setItem('role', role)
  if (role === 'admin') localStorage.setItem('token', 'dummy-token')
  return render(<ProjectForm />)
}

const submitProject = () => {
  const button = screen.getByRole('button', { name: 'Add Project' })
  fireEvent.submit(button.form)
}

describe('ProjectForm', () => {
  it('shows an admin-only message when the user is not an admin', () => {
    renderWithRole('user')

    expect(screen.getByText(/Please sign in as an admin to add projects/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/Title/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Add Project/i })).not.toBeInTheDocument()
  })

  it('renders the project form for an admin', () => {
    renderWithRole('admin')

    expect(screen.getByRole('heading', { name: 'Project Form' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Completion Date/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Project' })).toBeInTheDocument()
  })

  it('shows validation errors for every required field', async () => {
    const user = userEvent.setup()
    renderWithRole('admin')

    submitProject()

    await waitFor(() => expect(screen.getByText(/Title is required/i)).toBeInTheDocument())
    expect(screen.getByText(/First name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Last name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Completion date is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Description is required/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows an error for an invalid email address', async () => {
    const user = userEvent.setup()
    renderWithRole('admin')

    await user.type(screen.getByLabelText(/Email/i), 'bad-email')
    submitProject()

    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('creates a project with the Bearer token and resets the form', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      projectResponse({ _id: 'proj-1', title: 'Portfolio' }, { status: 201 })
    )

    renderWithRole('admin')

    await user.type(screen.getByLabelText(/Title/i), 'Portfolio')
    await user.type(screen.getByLabelText(/First Name/i), 'John')
    await user.type(screen.getByLabelText(/Last Name/i), 'Doe')
    await user.type(screen.getByLabelText(/Email/i), 'john@doe.com')
    await user.type(screen.getByLabelText(/Completion Date/i), '2026-12-31')
    await user.type(screen.getByLabelText(/Description/i), 'A portfolio project')
    submitProject()

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith('/api/projects', expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer dummy-token' }),
      }))
    )

    // Form is reset after successful creation
    await waitFor(() => expect(screen.getByLabelText(/Title/i)).toHaveValue(''))
    expect(screen.getByLabelText(/First Name/i)).toHaveValue('')
  })

  it('clears the session and shows a session-expired error on 401', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      projectResponse({ message: 'Invalid token' }, { ok: false, status: 401 })
    )

    renderWithRole('admin')

    await user.type(screen.getByLabelText(/Title/i), 'Portfolio')
    await user.type(screen.getByLabelText(/First Name/i), 'John')
    await user.type(screen.getByLabelText(/Last Name/i), 'Doe')
    await user.type(screen.getByLabelText(/Email/i), 'john@doe.com')
    await user.type(screen.getByLabelText(/Completion Date/i), '2026-12-31')
    await user.type(screen.getByLabelText(/Description/i), 'A portfolio project')
    submitProject()

    await waitFor(() => expect(screen.getByText(/Session expired/i)).toBeInTheDocument())
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('role')).toBeNull()
  })
})
