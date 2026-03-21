import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserAvatar } from '../../components/UserAvatar';

describe('UserAvatar Component', () => {
  const defaultProps = {
    username: 'testuser',
    avatar: undefined,
    size: 'md' as const,
  };

  it('should render with username initial when no avatar', () => {
    render(<UserAvatar {...defaultProps} />);
    expect(screen.getByText('T')).toBeInTheDocument();
  });

  it('should render avatar image when avatar URL provided', () => {
    render(<UserAvatar {...defaultProps} avatar="https://example.com/avatar.jpg" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    expect(img).toHaveAttribute('alt', 'testuser');
  });

  it('should apply small size', () => {
    const { container } = render(<UserAvatar {...defaultProps} size="sm" />);
    const avatar = container.querySelector('.w-8');
    expect(avatar).toBeInTheDocument();
  });

  it('should apply medium size by default', () => {
    const { container } = render(<UserAvatar {...defaultProps} />);
    const avatar = container.querySelector('.w-10');
    expect(avatar).toBeInTheDocument();
  });

  it('should apply large size', () => {
    const { container } = render(<UserAvatar {...defaultProps} size="lg" />);
    const avatar = container.querySelector('.w-12');
    expect(avatar).toBeInTheDocument();
  });

  it('should show first letter of username in uppercase', () => {
    render(<UserAvatar {...defaultProps} username="alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('should handle empty username gracefully', () => {
    render(<UserAvatar {...defaultProps} username="" />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });
});
