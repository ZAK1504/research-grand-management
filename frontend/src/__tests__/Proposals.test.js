import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Proposals from '../pages/Proposals';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Admin', role: 'admin' },
    isAdmin: true,
  }),
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockProposals = [
  {
    id: 1,
    title: 'AI Research',
    research_area: 'Computer Science',
    budget: '50000.00',
    status: 'pending',
    submission_date: '2026-01-15T10:00:00Z',
    submitted_by_detail: { name: 'Dr. Smith' },
  },
  {
    id: 2,
    title: 'Bio Study',
    research_area: 'Biology',
    budget: '30000.00',
    status: 'approved',
    submission_date: '2026-01-10T10:00:00Z',
    submitted_by_detail: { name: 'Dr. Jones' },
  },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
}));

const api = require('../services/api');

describe('Proposals Page', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: { results: mockProposals } });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', async () => {
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    expect(screen.getByText('All Proposals')).toBeInTheDocument();
  });

  it('displays status filter dropdown', () => {
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    expect(screen.getByDisplayValue('All Status')).toBeInTheDocument();
  });

  it('displays proposals after loading', async () => {
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('AI Research')).toBeInTheDocument();
      expect(screen.getByText('Bio Study')).toBeInTheDocument();
    });
  });

  it('displays status filter dropdown', () => {
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    expect(screen.getByDisplayValue('All Status')).toBeInTheDocument();
  });

  it('shows search bar', () => {
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText('Search proposals...')).toBeInTheDocument();
  });

  it('shows empty state when no proposals', async () => {
    api.get.mockResolvedValue({ data: { results: [] } });
    render(
      <MemoryRouter>
        <Proposals />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No proposals found.')).toBeInTheDocument();
    });
  });
});
