import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Projects from '../pages/Projects';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, variants, layout, ...rest } = props;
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

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'test@example.com', first_name: 'Test', role: 'admin' },
    isAdmin: true,
  }),
}));

const mockProjects = [
  {
    id: 1,
    title: 'AI Research',
    description: 'Deep learning',
    status: 'active',
    start_date: '2025-01-01',
    end_date: '2025-12-31',
    researchers: [{ id: 1, email: 'a@a.com', first_name: 'Alice', last_name: 'A' }],
  },
  {
    id: 2,
    title: 'Climate Study',
    description: 'Weather',
    status: 'completed',
    start_date: '2024-01-01',
    end_date: '2024-12-31',
    researchers: [],
  },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const api = require('../services/api');

describe('Projects Page', () => {
  beforeEach(() => {
    api.get.mockImplementation((url) => {
      if (url.includes('/projects/')) return Promise.resolve({ data: { results: mockProjects } });
      if (url.includes('/users/')) return Promise.resolve({ data: { results: [{ id: 1, email: 'a@a.com', first_name: 'Alice', last_name: 'A' }] } });
      return Promise.resolve({ data: { results: [] } });
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    expect(screen.getByText('Projects')).toBeInTheDocument();
  });

  it('displays project data after loading', async () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('AI Research')).toBeInTheDocument();
      expect(screen.getByText('Climate Study')).toBeInTheDocument();
    });
  });

  it('has create project button', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    expect(screen.getByText('New Project')).toBeInTheDocument();
  });

  it('toggles create form', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText('New Project'));
    expect(screen.getByText('Create New Project')).toBeInTheDocument();
  });

  it('shows empty state with no projects', async () => {
    api.get.mockResolvedValue({ data: { results: [] } });
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No projects found.')).toBeInTheDocument();
    });
  });

  it('calls API on mount', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );
    expect(api.get).toHaveBeenCalled();
  });
});
