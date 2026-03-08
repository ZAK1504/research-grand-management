import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Grants from '../pages/Grants';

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

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockGrants = [
  {
    id: 1,
    funding_agency: 'NSF',
    project_title: 'AI Project',
    amount: '100000.00',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
  },
];

const mockProjects = [
  { id: 1, title: 'AI Project' },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const api = require('../services/api');

describe('Grants Page', () => {
  beforeEach(() => {
    api.get.mockImplementation((url) => {
      if (url.includes('/grants/')) return Promise.resolve({ data: { results: mockGrants } });
      if (url.includes('/projects/')) return Promise.resolve({ data: { results: mockProjects } });
      return Promise.resolve({ data: { results: [] } });
    });
    api.post.mockResolvedValue({ data: {} });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', () => {
    render(
      <MemoryRouter>
        <Grants />
      </MemoryRouter>
    );
    expect(screen.getByText('Grants')).toBeInTheDocument();
  });

  it('renders add grant button', () => {
    render(
      <MemoryRouter>
        <Grants />
      </MemoryRouter>
    );
    expect(screen.getByText('Add Grant')).toBeInTheDocument();
  });

  it('displays grants after loading', async () => {
    render(
      <MemoryRouter>
        <Grants />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('NSF')).toBeInTheDocument();
      expect(screen.getByText('AI Project')).toBeInTheDocument();
    });
  });

  it('toggles add grant form', () => {
    render(
      <MemoryRouter>
        <Grants />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText('Add Grant'));
    expect(screen.getByText('Add New Grant')).toBeInTheDocument();
  });

  it('shows empty state when no grants', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/grants/')) return Promise.resolve({ data: { results: [] } });
      return Promise.resolve({ data: { results: [] } });
    });
    render(
      <MemoryRouter>
        <Grants />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No grants found.')).toBeInTheDocument();
    });
  });
});
