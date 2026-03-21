import { useState, useEffect } from 'react';
import { BotCommand, CommandOption } from '@nexus/shared';
import { getChannelCommands, executeCommand } from '../lib/api/commands';
import { CommandParameterInput } from './CommandParameterInput';

interface CommandExecutionModalProps {
  command: BotCommand;
  channelId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function CommandExecutionModal({
  command,
  channelId,
  onClose,
  onSuccess,
}: CommandExecutionModalProps) {
  const [options, setOptions] = useState<Record<string, any>>({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOptionChange = (optionName: string, value: any) => {
    setOptions((prev) => ({ ...prev, [optionName]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsExecuting(true);

    try {
      await executeCommand({
        commandId: command.id,
        channelId,
        options,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to execute command');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">
              Execute Command: /{command.name}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-gray-400 text-sm mb-6">{command.description}</p>

          {error && (
            <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {command.options && command.options.length > 0 ? (
              <div className="space-y-4 mb-6">
                {command.options.map((option) => (
                  <CommandParameterInput
                    key={option.name}
                    option={option}
                    value={options[option.name]}
                    onChange={(value) => handleOptionChange(option.name, value)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm mb-6">
                This command has no parameters.
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isExecuting}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExecuting ? 'Executing...' : 'Execute'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
