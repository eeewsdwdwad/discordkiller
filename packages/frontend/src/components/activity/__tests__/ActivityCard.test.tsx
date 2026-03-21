import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ActivityCard } from '../ActivityCard';

describe('ActivityCard', () => {
  const mockActivity = {
    id: '1',
    type: 'PLAYING' as const,
    name: 'Minecraft',
    details: 'Building a castle',
    state: 'In survival mode',
    startTime: new Date().toISOString()
  };

  beforeEach(() => {
    vi.clearAllTimers();
    vi.useFakeTimers();
  });

  it('renders activity information', () => {
    render(<ActivityCard activity={mockActivity} />);

    expect(screen.getByText('Minecraft')).toBeInTheDocument();
    expect(screen.getByText('Building a castle')).toBeInTheDocument();
    expect(screen.getByText('In survival mode')).toBeInTheDocument();
    expect(screen.getByText('Playing')).toBeInTheDocument();
  });

  it('shows elapsed time when enabled', async () => {
    render(<ActivityCard activity={mockActivity} showElapsedTime={true} />);

    await waitFor(() => {
      expect(screen.getByText(/elapsed/i)).toBeInTheDocument();
    });
  });

  it('hides elapsed time when disabled', () => {
    render(<ActivityCard activity={mockActivity} showElapsedTime={false} />);

    expect(screen.queryByText(/elapsed/i)).not.toBeInTheDocument();
  });

  it('displays correct icon for activity type', () => {
    const { container } = render(<ActivityCard activity={mockActivity} />);

    // Check for gamepad icon (PLAYING type)
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders activity images when provided', () => {
    const activityWithImages = {
      ...mockActivity,
      largeImage: 'https://example.com/large.png',
      smallImage: 'https://example.com/small.png'
    };

    render(<ActivityCard activity={activityWithImages} />);

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute('src', 'https://example.com/large.png');
    expect(images[1]).toHaveAttribute('src', 'https://example.com/small.png');
  });

  it('shows correct label for LISTENING type', () => {
    const listeningActivity = {
      ...mockActivity,
      type: 'LISTENING' as const,
      name: 'Bohemian Rhapsody',
      details: 'Queen'
    };

    render(<ActivityCard activity={listeningActivity} />);

    expect(screen.getByText('Listening to')).toBeInTheDocument();
  });
});
