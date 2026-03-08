import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => {
      const { initial, animate, exit, transition, whileHover, whileTap, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

const mockStatsAdmin = {
  total_users: 10,
  total_proposals: 5,
  active_projects: 3,
  total_funding: 150000,
  proposals_by_status: [
    { status: 'pending', count: 2 },
    { status: 'approved', count: 2 },
    { status: 'rejected', count: 1 },
  ],
  projects_by_status: [
    { status: 'in_progress', count: 2 },
    { status: 'completed', count: 1 },
  ],
  proposals_by_department: [
    { submitted_by__department: 'CS', count: 3 },
  ],
  funding_by_agency: [
    { funding_agency: 'NSF', total: 100000 },
  ],
};

const mockStatsResearcher = {
  my_proposals: 2,
  pending_proposals: 1,
  my_projects: 1,
  total_funding: 50000,
  proposals_by_status: [
    { status: 'pending', count: 1 },
    { status: 'approved', count: 1 },
  ],
};

// Mock API
jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Admin', role: 'admin' },
    isAdmin: true,
  }),
}));

jest.mock('recharts', () => ({
  PieChart: ({ children }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  BarChart: ({ children }) => <div>{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  Legend: () => null,
}));

jest.mock('../services/api', () => ({
  get: jest.fn(),
}));

const api = require('../services/api');

describe('Dashboard Page', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: mockStatsAdmin });
  });

  afterEach(() => jest.restoreAllMocks());

  it('renders welcome message with user name', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    });
  });

  it('calls dashboard API on mount', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/auth/dashboard/');
    });
  });
});
