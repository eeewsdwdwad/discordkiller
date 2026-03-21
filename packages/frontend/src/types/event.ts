export type EventType = 'VOICE' | 'STAGE' | 'EXTERNAL';
export type RSVPStatus = 'INTERESTED' | 'GOING' | 'NOT_GOING';

export interface Event {
  id: string;
  serverId: string;
  channelId?: string;
  name: string;
  description?: string;
  coverImage?: string;
  startTime: string;
  endTime?: string;
  location?: string;
  type: EventType;
  recurring: boolean;
  recurrence?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    interval: number;
    endDate?: string;
  };
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    username: string;
    avatar?: string;
  };
  channel?: {
    id: string;
    name: string;
    type: string;
  };
  server?: {
    id: string;
    name: string;
    icon?: string;
  };
  rsvps: EventRSVP[];
  _count?: {
    rsvps: number;
  };
}

export interface EventRSVP {
  id: string;
  eventId: string;
  userId: string;
  status: RSVPStatus;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export interface CreateEventData {
  name: string;
  description?: string;
  coverImage?: string;
  startTime: string;
  endTime?: string;
  channelId?: string;
  location?: string;
  type: EventType;
  recurring?: boolean;
  recurrence?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    interval: number;
    endDate?: string;
  };
}

export interface UpdateEventData extends Partial<CreateEventData> {}
