import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CommandExecutionModal } from '../../components/CommandExecutionModal';
import { BotCommand, CommandOptionType } from '@nexus/shared';
import * as commandsApi from '../../lib/api/commands';

vi.mock('../../lib/api/commands');

describe('CommandExecutionModal', () => {
  const mockCommand: BotCommand = {
    id: 'cmd1',
    botId: 'bot1',
    name: 'greet',
    description: 'Send a greeting',
    options: [
      {
        name: 'user',
        description: 'User to greet',
        type: CommandOptionType.STRING,
        required: true,
      },
      {
        name: 'message',
        description: 'Custom message',
        type: CommandOptionType.STRING,
        required: false,
      },
    ],
  };

  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();
  const channelId = 'channel1';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders command details', () => {
    render(
      <CommandExecutionModal
        command={mockCommand}
        channelId={channelId}
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText('Execute Command: /greet')).toBeInTheDocument();
    expect(screen.getByText('Send a greeting')).toBeInTheDocument();
  });

  it('renders parameter inputs', () => {
    render(
      <CommandExecutionModal
        command={mockCommand}
        channelId={channelId}
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText('user')).toBeInTheDocument();
    expect(screen.getByText('message')).toBeInTheDocument();
  });

  it('calls onClose when cancel is clicked', () => {
    render(
      <CommandExecutionModal
        command={mockCommand}
        channelId={channelId}
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    fireEvent.click(screen.getByText('Cancel'));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('executes command with parameters', async () => {
    vi.mocked(commandsApi.executeCommand).mockResolvedValue({
      success: true,
      interactionId: 'int1',
      message: 'Command executed',
    });

    render(
      <CommandExecutionModal
        command={mockCommand}
        channelId={channelId}
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const userInput = screen.getByPlaceholderText('User to greet');
    fireEvent.change(userInput, { target: { value: 'John' } });

    fireEvent.click(screen.getByText('Execute'));

    await waitFor(() => {
      expect(commandsApi.executeCommand).toHaveBeenCalledWith({
        commandId: 'cmd1',
        channelId: 'channel1',
        options: { user: 'John' },
      });
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('displays error message on execution failure', async () => {
    vi.mocked(commandsApi.executeCommand).mockRejectedValue({
      response: { data: { error: 'Command failed' } },
    });

    render(
      <CommandExecutionModal
        command={mockCommand}
        channelId={channelId}
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    fireEvent.click(screen.getByText('Execute'));

    await waitFor(() => {
      expect(screen.getByText('Command failed')).toBeInTheDocument();
    });
  });
});
