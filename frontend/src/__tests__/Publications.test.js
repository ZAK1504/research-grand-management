import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Publications from '../pages/Publications';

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

const mockPubs = [
  {
    id: 1,
    title: 'Deep Learning Paper',
    authors: 'Smith, Jones',
    journal: 'Nature',
    publication_year: 2026,
    project_title: 'AI Project',
    file_upload: null,
  },
];

jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const api = require('../services/api');

describe('Publications Page', () => {
  beforeEach(() => {
    api.get.mockImplementation((url) => {
      if (url.includes('/publications/')) return Promise.resolve({ data: { results: mockPubs } });
      if (url.includes('/projects/')) return Promise.resolve({ data: { results: [{ id: 1, title: 'AI' }] } });
      return Promise.resolve({ data: { results: [] } });
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders page title', () => {
    render(
      <MemoryRouter>
        <Publications />
      </MemoryRouter>
    );
    expect(screen.getByText('Publications')).toBeInTheDocument();
  });

  it('displays publications after loading', async () => {
    render(
      <MemoryRouter>
        <Publications />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Deep Learning Paper')).toBeInTheDocument();
      expect(screen.getByText('Nature')).toBeInTheDocument();
    });
  });

  it('toggles add publication form', () => {
    render(
      <MemoryRouter>
        <Publications />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText('Add Publication'));
    expect(screen.getByText('Add New Publication')).toBeInTheDocument();
  });

  it('shows search bar', () => {
    render(
      <MemoryRouter>
        <Publications />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText('Search publications...')).toBeInTheDocument();
  });

  it('shows empty state when no publications', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/publications/')) return Promise.resolve({ data: { results: [] } });
      return Promise.resolve({ data: { results: [] } });
    });
    render(
      <MemoryRouter>
        <Publications />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('No publications found.')).toBeInTheDocument();
    });
  });
});
