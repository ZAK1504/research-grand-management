import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchBar from '../components/SearchBar';

describe('SearchBar', () => {
  it('renders with default placeholder', () => {
    render(<SearchBar onSearch={jest.fn()} />);
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    render(<SearchBar onSearch={jest.fn()} placeholder="Search grants..." />);
    expect(screen.getByPlaceholderText('Search grants...')).toBeInTheDocument();
  });

  it('renders search button', () => {
    render(<SearchBar onSearch={jest.fn()} />);
    expect(screen.getByText('Search')).toBeInTheDocument();
  });

  it('calls onSearch with query on submit', () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByPlaceholderText('Search...');
    fireEvent.change(input, { target: { value: 'test query' } });
    fireEvent.submit(input.closest('form'));

    expect(mockOnSearch).toHaveBeenCalledWith('test query');
  });

  it('calls onSearch with empty string when submitted empty', () => {
    const mockOnSearch = jest.fn();
    render(<SearchBar onSearch={mockOnSearch} />);

    fireEvent.submit(screen.getByText('Search').closest('form'));
    expect(mockOnSearch).toHaveBeenCalledWith('');
  });
});
