import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SlashCommandPicker } from '../../components/SlashCommandPicker';
import { BotCommand, CommandOptionType } from '@nexus/shared';

describe('SlashCommandPicker', () => {
  const mockCommands: BotCommand[] = [
    {
      id: '1',
      botId: 'bot1',
      name: 'help',
      description: 'Show help information',
      options: [],
    },
    {
      id: '2',
      botId: 'bot1',
      name: 'ping',
      description: 'Check bot latency',
      options: [],
    },
    {
      id: '3',
      botId: 'bot2',
      name: 'weather',
      description: 'Get weather information',
      options: [
        {
          name: 'location',
          description: 'City name',
          type: CommandOptionType.STRING,
          required: true,
        },
      ],
    },
  ];

  const mockOnSelect = vi.fn();
  const mockOnClose = vi.fn();
  const position = { top: 100, left: 50 };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders filtered commands based on query', () => {
    render(
      <SlashCommandPicker
        commands={mockCommands}
        query="help"
        onSelect={mockOnSelect}
        onClose={mockOnClose}
        position={position}
      />
    );

    expect(screen.getByText('/help')).toBeInTheDocument();
    expect(screen.queryByText('/ping')).not.toBeInTheDocument();
  });

  it('shows all commands when query is empty', () => {
    render(
      <SlashCommandPicker
        commands={mockCommands}
        query=""
        onSelect={mockOnSelect}
        onClose={mockOnClose}
        position={position}
      />
    );

    expect(screen.getByText('/help')).toBeInTheDocument();
    expect(screen.getByText('/ping')).toBeInTheDocument();
    expect(screen.getByText('/weather')).toBeInTheDocument();
  });

  it('calls onSelect when command is clicked', () => {
    render(
      <SlashCommandPicker
        commands={mockCommands}
        query=""
        onSelect={mockOnSelect}
        onClose={mockOnClose}
        position={position}
      />
    );

    fireEvent.click(screen.getByText('/help'));
    expect(mockOnSelect).toHaveBeenCalledWith(mockCommands[0]);
  });

  it('displays command options', () => {
    render(
      <SlashCommandPicker
        commands={mockCommands}
        query="weather"
        onSelect={mockOnSelect}
        onClose={mockOnClose}
        position={position}
      />
    );

    expect(screen.getByText('location*')).toBeInTheDocument();
  });

  it('returns null when no commands match query', () => {
    const { container } = render(
      <SlashCommandPicker
        commands={mockCommands}
        query="nonexistent"
        onSelect={mockOnSelect}
        onClose={mockOnClose}
        position={position}
      />
    );

    expect(container.firstChild).toBeNull();
  });
});
