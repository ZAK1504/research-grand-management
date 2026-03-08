import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Milestones from '../pages/Milestones';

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

const mockMilestones = [
  {
    id: 1,
    milestone_title: 'Literature Review',
    description: 'Complete review',
    due_date: '2026-06-01',
    status: 'pending',
  },
  {
    id: 2,
    milestone_title: 'Data Collection',
    description: '',
    due_date: '2026-09-01',
    status: 'in_progress',
  },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
}));

const api = require('../services/api');

describe('Milestones Page', () => {
  beforeEach(() => {
    api.get.mockImplementation((url) => {
      if (url.includes('/milestones/')) return Promise.resolve({ data: { results: mockMilestones } });
      if (url.includes('/projects/')) return Promise.resolve({ data: { results: [{ id: 1, title: 'P1' }] } });
      return Promise.resolve({ data: { results: [] } });
    });
    api.patch.mockResolvedValue({ data: {} });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', () => {
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    expect(screen.getByText('Milestones')).toBeInTheDocument();
  });

  it('displays milestones after loading', async () => {
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Literature Review')).toBeInTheDocument();
      expect(screen.getByText('Data Collection')).toBeInTheDocument();
    });
  });

  it('renders add milestone button', () => {
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    expect(screen.getByText('Add Milestone')).toBeInTheDocument();
  });

  it('toggles form', () => {
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText('Add Milestone'));
    expect(screen.getByText('Add New Milestone')).toBeInTheDocument();
  });

  it('shows empty description as dash', async () => {
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('—')).toBeInTheDocument();
    });
  });

  it('shows empty state with no milestones', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/milestones/')) return Promise.resolve({ data: { results: [] } });
      return Promise.resolve({ data: { results: [] } });
    });
    render(
      <MemoryRouter>
        <Milestones />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No milestones found.')).toBeInTheDocument();
    });
  });
});
