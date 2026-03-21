import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusIndicator } from '../../components/StatusIndicator';

describe('StatusIndicator Component', () => {
  it('should render online status', () => {
    const { container } = render(<StatusIndicator status="ONLINE" />);
    const indicator = container.querySelector('.bg-success-500');
    expect(indicator).toBeInTheDocument();
  });

  it('should render idle status', () => {
    const { container } = render(<StatusIndicator status="IDLE" />);
    const indicator = container.querySelector('.bg-warning-500');
    expect(indicator).toBeInTheDocument();
  });

  it('should render dnd status', () => {
    const { container } = render(<StatusIndicator status="DND" />);
    const indicator = container.querySelector('.bg-error-500');
    expect(indicator).toBeInTheDocument();
  });

  it('should render offline status', () => {
    const { container } = render(<StatusIndicator status="OFFLINE" />);
    const indicator = container.querySelector('.bg-gray-500');
    expect(indicator).toBeInTheDocument();
  });

  it('should apply small size', () => {
    const { container } = render(<StatusIndicator status="ONLINE" size="sm" />);
    const indicator = container.querySelector('.w-2');
    expect(indicator).toBeInTheDocument();
  });

  it('should apply medium size by default', () => {
    const { container } = render(<StatusIndicator status="ONLINE" />);
    const indicator = container.querySelector('.w-3');
    expect(indicator).toBeInTheDocument();
  });

  it('should apply large size', () => {
    const { container } = render(<StatusIndicator status="ONLINE" size="lg" />);
    const indicator = container.querySelector('.w-4');
    expect(indicator).toBeInTheDocument();
  });

  it('should be a circular indicator', () => {
    const { container } = render(<StatusIndicator status="ONLINE" />);
    const indicator = container.querySelector('.rounded-full');
    expect(indicator).toBeInTheDocument();
  });

  it('should accept custom className', () => {
    const { container } = render(<StatusIndicator status="ONLINE" className="custom-status" />);
    const indicator = container.querySelector('.custom-status');
    expect(indicator).toBeInTheDocument();
  });
});
