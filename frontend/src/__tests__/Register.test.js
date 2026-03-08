import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
    form: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...rest } = props;
      return <form {...rest}>{children}</form>;
    },
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

const mockRegister = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    register: mockRegister,
    user: null,
  }),
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

describe('Register Page', () => {
  beforeEach(() => {
    mockRegister.mockReset();
    mockNavigate.mockReset();
  });

  const getField = (name) => document.querySelector(`input[name="${name}"]`);

  it('renders registration form fields', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    expect(screen.getByText(/Full Name/)).toBeInTheDocument();
    expect(screen.getByText(/Email/)).toBeInTheDocument();
    expect(screen.getByText(/Department/)).toBeInTheDocument();
    expect(screen.getByText(/^Password/)).toBeInTheDocument();
    expect(screen.getByText(/Confirm Password/)).toBeInTheDocument();
  });

  it('renders create account button', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: /Create Account/ })).toBeInTheDocument();
  });

  it('renders link to login', () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
  });

  it('submits form with all fields', async () => {
    mockRegister.mockResolvedValue({});
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(container.querySelector('input[name="name"]'), {
      target: { value: 'Dr. Smith', name: 'name' },
    });
    fireEvent.change(container.querySelector('input[name="email"]'), {
      target: { value: 'smith@lab.edu', name: 'email' },
    });
    fireEvent.change(container.querySelector('input[name="department"]'), {
      target: { value: 'Physics', name: 'department' },
    });
    fireEvent.change(container.querySelector('input[name="password"]'), {
      target: { value: 'secure1234', name: 'password' },
    });
    fireEvent.change(container.querySelector('input[name="confirmPassword"]'), {
      target: { value: 'secure1234', name: 'confirmPassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/ }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'Dr. Smith',
        email: 'smith@lab.edu',
        department: 'Physics',
        password: 'secure1234',
        role: 'researcher',
      });
    });
  });

  it('navigates to dashboard on success', async () => {
    mockRegister.mockResolvedValue({});
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(container.querySelector('input[name="name"]'), {
      target: { value: 'Test', name: 'name' },
    });
    fireEvent.change(container.querySelector('input[name="email"]'), {
      target: { value: 'test@test.com', name: 'email' },
    });
    fireEvent.change(container.querySelector('input[name="password"]'), {
      target: { value: 'test12345', name: 'password' },
    });
    fireEvent.change(container.querySelector('input[name="confirmPassword"]'), {
      target: { value: 'test12345', name: 'confirmPassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/ }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });
});
