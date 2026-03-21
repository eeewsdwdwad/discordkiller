export interface Bot {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  verified: boolean;
  ownerId: string;
}

export interface BotCommand {
  id: string;
  botId: string;
  name: string;
  description: string;
  options?: CommandOption[];
}

export enum CommandOptionType {
  STRING = 1,
  INTEGER = 2,
  BOOLEAN = 3,
  USER = 4,
  CHANNEL = 5,
  ROLE = 6,
  NUMBER = 7,
}

export interface CommandOption {
  name: string;
  description: string;
  type: CommandOptionType;
  required?: boolean;
  choices?: CommandChoice[];
  minValue?: number;
  maxValue?: number;
  minLength?: number;
  maxLength?: number;
}

export interface CommandChoice {
  name: string;
  value: string | number;
}

export interface SlashCommandExecution {
  commandId: string;
  channelId: string;
  options?: Record<string, any>;
}

export interface SlashCommandResponse {
  content?: string;
  embeds?: any[];
  ephemeral?: boolean;
}
