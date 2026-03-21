import api from '../api';
import { BotCommand, SlashCommandExecution, SlashCommandResponse } from '@nexus/shared';

export const getChannelCommands = async (channelId: string): Promise<BotCommand[]> => {
  const response = await api.get(`/servers/channels/${channelId}/commands`);
  return response.data;
};

export const executeCommand = async (
  execution: SlashCommandExecution
): Promise<SlashCommandResponse> => {
  const response = await api.post('/commands/execute', execution);
  return response.data;
};
