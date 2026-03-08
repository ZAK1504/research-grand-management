import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Users from '../pages/Users';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, variants, layout, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
    h1: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, variants, layout, ...rest } = props;
      return <h1 {...rest}>{children}</h1>;
    },
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'admin@test.com', name: 'Admin', role: 'admin' },
    isAdmin: true,
  }),
}));

const mockUsers = [
  {
    id: 1,
    email: 'admin@test.com',
    name: 'Admin User',
    role: 'admin',
    is_active: true,
    department: 'CS',
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 2,
    email: 'res@test.com',
    name: 'Researcher One',
    role: 'researcher',
    is_active: true,
    department: 'Physics',
    created_at: '2025-02-01T00:00:00Z',
  },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
}));

const api = require('../services/api');

describe('Users Page', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: mockUsers });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', () => {
    render(
      <MemoryRouter>
        <Users />
      </MemoryRouter>
    );
    expect(screen.getByText('All Users')).toBeInTheDocument();
  });

  it('displays users after loading', async () => {
    render(
      <MemoryRouter>
        <Users />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('admin@test.com')).toBeInTheDocument();
      expect(screen.getByText('res@test.com')).toBeInTheDocument();
    });
  });

  it('shows user roles', async () => {
    render(
      <MemoryRouter>
        <Users />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('admin')).toBeInTheDocument();
      expect(screen.getByText('researcher')).toBeInTheDocument();
    });
  });

  it('shows departments', async () => {
    render(
      <MemoryRouter>
        <Users />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('CS')).toBeInTheDocument();
      expect(screen.getByText('Physics')).toBeInTheDocument();
    });
  });

  it('shows empty state with no users', async () => {
    api.get.mockResolvedValue({ data: [] });
    render(
      <MemoryRouter>
        <Users />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No users found.')).toBeInTheDocument();
    });
  });
});
