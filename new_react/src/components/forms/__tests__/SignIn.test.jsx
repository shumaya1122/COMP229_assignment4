import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignIn from '../SignIn'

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

const signInResponse = (body, { ok = true, status = 200 } = {}) =>
  Promise.resolve({ ok, status, json: async () => body })

const submitSignIn = () => {
  const button = screen.getByRole('button', { name: 'Sign In' })
  fireEvent.submit(button.form)
}

describe('SignIn', () => {
  it('renders the sign-in form', () => {
    render(<SignIn />)

    expect(screen.getByRole('heading', { name: 'Sign In' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument()
  })

  it('shows validation errors when submitted empty', async () => {
    const user = userEvent.setup()
    render(<SignIn />)

    submitSignIn()

    expect(screen.getByText(/Email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows an error for an invalid email address', async () => {
    const user = userEvent.setup()
    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'not-an-email')
    submitSignIn()

    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('clears a field error when the user types again', async () => {
    const user = userEvent.setup()
    render(<SignIn />)

    submitSignIn()
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Password/i), 'secret123')
    expect(screen.queryByText(/Password is required/i)).not.toBeInTheDocument()
  })

  it('stores the token and shows the signed-in state on success', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      signInResponse({ message: 'Signed in successfully', token: 'abc123', role: 'admin' })
    )

    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@portfolio.com')
    await user.type(screen.getByLabelText(/Password/i), 'secret123')
    submitSignIn()

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith('/api/users/signin', expect.objectContaining({ method: 'POST' }))
    )
    await waitFor(() => expect(localStorage.getItem('token')).toBe('abc123'))
    await waitFor(() => expect(screen.getByText(/Signed In Successfully/i)).toBeInTheDocument())
    expect(screen.getByText(/admin@portfolio.com/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign Out' })).toBeInTheDocument()
  })

  it('shows the API error and does not store a token when sign-in fails (401)', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      signInResponse({ message: 'Invalid email or password' }, { ok: false, status: 401 })
    )

    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@portfolio.com')
    await user.type(screen.getByLabelText(/Password/i), 'wrong')
    submitSignIn()

    await waitFor(() =>
      expect(screen.getByText(/Invalid email or password/i)).toBeInTheDocument()
    )
    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.queryByText(/Signed In Successfully/i)).not.toBeInTheDocument()
  })

  it('shows a network error when the request fails', async () => {
    const user = userEvent.setup()
    fetchMock.mockRejectedValueOnce(new Error('Failed to fetch'))

    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@portfolio.com')
    await user.type(screen.getByLabelText(/Password/i), 'secret123')
    submitSignIn()

    await waitFor(() => expect(screen.getByText(/Failed to fetch/i)).toBeInTheDocument())
  })

  it('disables the submit button while loading', async () => {
    const user = userEvent.setup()
    let resolveFetch
    fetchMock.mockImplementation(
      () => new Promise((resolve) => (resolveFetch = resolve))
    )

    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@portfolio.com')
    await user.type(screen.getByLabelText(/Password/i), 'secret123')
    submitSignIn()

    expect(screen.getByRole('button', { name: /Signing in/i })).toBeDisabled()

    resolveFetch(
      signInResponse({ message: 'ok', token: 't', role: 'user' })
    )
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Sign In' })).not.toBeDisabled()
    )
  })

  it('signs out and clears the token', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(
      signInResponse({ message: 'ok', token: 't', role: 'user' })
    )

    render(<SignIn />)

    await user.type(screen.getByLabelText(/Email Address/i), 'admin@portfolio.com')
    await user.type(screen.getByLabelText(/Password/i), 'secret123')
    submitSignIn()
    await waitFor(() => expect(localStorage.getItem('token')).toBe('t'))

    await user.click(screen.getByRole('button', { name: 'Sign Out' }))

    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.queryByText(/Signed In Successfully/i)).not.toBeInTheDocument()
  })
})
