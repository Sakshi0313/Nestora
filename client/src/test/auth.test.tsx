// auth.test.tsx — Frontend tests for Register and Login forms.

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import RegisterPage from '../pages/Auth/RegisterPage';
import LoginPage from '../pages/Auth/LoginPage';
import { AuthContext } from '../context/AuthContext';
import type { AuthContextType } from '../types/auth';

// ── Helpers ───────────────────────────────────────────────────────────────────

const mockAuthContext = (overrides: Partial<AuthContextType> = {}): AuthContextType => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  register: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  refreshUser: vi.fn(),
  ...overrides,
});

const renderWithAuth = (ui: React.ReactElement, ctx: AuthContextType) =>
  render(
    <AuthContext.Provider value={ctx}>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthContext.Provider>
  );

// Use input IDs directly to avoid ambiguity with button labels
const getById = (id: string) => document.getElementById(id) as HTMLElement;

// ─────────────────────────────────────────────────────────────────────────────
describe('RegisterPage', () => {
  test('renders all form fields', () => {
    renderWithAuth(<RegisterPage />, mockAuthContext());
    expect(getById('name')).toBeInTheDocument();
    expect(getById('email')).toBeInTheDocument();
    expect(getById('password')).toBeInTheDocument();
    expect(getById('confirmPassword')).toBeInTheDocument();
  });

  test('shows validation errors when submitted empty', async () => {
    renderWithAuth(<RegisterPage />, mockAuthContext());
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => {
      expect(screen.getByText(/name must be at least/i)).toBeInTheDocument();
    });
  });

  test('shows error when passwords do not match', async () => {
    renderWithAuth(<RegisterPage />, mockAuthContext());
    fireEvent.change(getById('name'), { target: { value: 'Test User' } });
    fireEvent.change(getById('email'), { target: { value: 'test@example.com' } });
    fireEvent.change(getById('password'), { target: { value: 'Password1' } });
    fireEvent.change(getById('confirmPassword'), { target: { value: 'Different1' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });
  });

  test('calls register with correct data on valid submission', async () => {
    const mockRegister = vi.fn().mockResolvedValue(undefined);
    renderWithAuth(<RegisterPage />, mockAuthContext({ register: mockRegister }));

    fireEvent.change(getById('name'), { target: { value: 'Test User' } });
    fireEvent.change(getById('email'), { target: { value: 'test@example.com' } });
    fireEvent.change(getById('password'), { target: { value: 'Password1' } });
    fireEvent.change(getById('confirmPassword'), { target: { value: 'Password1' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password1',
      });
    });
  });

  test('displays API error on registration failure', async () => {
    const mockRegister = vi.fn().mockRejectedValue(new Error('An account with this email already exists.'));
    renderWithAuth(<RegisterPage />, mockAuthContext({ register: mockRegister }));

    fireEvent.change(getById('name'), { target: { value: 'Test User' } });
    fireEvent.change(getById('email'), { target: { value: 'test@example.com' } });
    fireEvent.change(getById('password'), { target: { value: 'Password1' } });
    fireEvent.change(getById('confirmPassword'), { target: { value: 'Password1' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/already exists/i)).toBeInTheDocument();
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('LoginPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  test('renders email and password fields', () => {
    renderWithAuth(<LoginPage />, mockAuthContext());
    expect(getById('email')).toBeInTheDocument();
    expect(getById('password')).toBeInTheDocument();
  });

  test('shows validation error for invalid email', async () => {
    renderWithAuth(<LoginPage />, mockAuthContext());
    fireEvent.change(getById('email'), { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    });
  });

  test('calls login with correct credentials', async () => {
    const mockLogin = vi.fn().mockResolvedValue(undefined);
    renderWithAuth(<LoginPage />, mockAuthContext({ login: mockLogin }));

    fireEvent.change(getById('email'), { target: { value: 'test@example.com' } });
    fireEvent.change(getById('password'), { target: { value: 'Password1' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Password1',
      });
    });
  });

  test('displays API error on login failure', async () => {
    const mockLogin = vi.fn().mockRejectedValue(new Error('Invalid email or password.'));
    renderWithAuth(<LoginPage />, mockAuthContext({ login: mockLogin }));

    fireEvent.change(getById('email'), { target: { value: 'test@example.com' } });
    fireEvent.change(getById('password'), { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
    });
  });
});
