import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SetActivityModal } from '../SetActivityModal';
import { api } from '../../../lib/api';

vi.mock('../../../lib/api');

describe('SetActivityModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the modal with all fields', () => {
    render(<SetActivityModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    expect(screen.getByText('Set Activity')).toBeInTheDocument();
    expect(screen.getByLabelText(/Activity Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Details/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/State/i)).toBeInTheDocument();
  });

  it('shows error when name is empty', async () => {
    render(<SetActivityModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const submitButton = screen.getByText('Set Activity');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Activity name is required')).toBeInTheDocument();
    });
  });

  it('submits activity successfully', async () => {
    (api.post as any).mockResolvedValue({ data: { id: '1' } });

    render(<SetActivityModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const nameInput = screen.getByLabelText(/Name/i);
    fireEvent.change(nameInput, { target: { value: 'Minecraft' } });

    const submitButton = screen.getByText('Set Activity');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/activities', {
        type: 'PLAYING',
        name: 'Minecraft',
        details: undefined,
        state: undefined
      });
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('handles API errors', async () => {
    (api.post as any).mockRejectedValue({
      response: { data: { error: 'Failed to set activity' } }
    });

    render(<SetActivityModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const nameInput = screen.getByLabelText(/Name/i);
    fireEvent.change(nameInput, { target: { value: 'Test' } });

    const submitButton = screen.getByText('Set Activity');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Failed to set activity')).toBeInTheDocument();
    });
  });

  it('closes modal when cancel is clicked', () => {
    render(<SetActivityModal onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
