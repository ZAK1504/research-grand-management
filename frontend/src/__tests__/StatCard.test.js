import React from 'react';
import { render, screen } from '@testing-library/react';
import StatCard from '../components/StatCard';

describe('StatCard', () => {
  it('renders title and value', () => {
    render(<StatCard title="Total Users" value={42} icon="users" color="blue" />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders with zero value', () => {
    render(<StatCard title="Empty" value={0} icon="proposals" color="purple" />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('renders with large number', () => {
    render(<StatCard title="Funding" value={1000000} icon="grants" color="green" />);
    expect(screen.getByText('1000000')).toBeInTheDocument();
  });

  it('renders string value', () => {
    render(<StatCard title="Amount" value="$50,000" icon="grants" color="green" />);
    expect(screen.getByText('$50,000')).toBeInTheDocument();
  });
});
