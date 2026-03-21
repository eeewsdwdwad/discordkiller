export interface Webhook {
  id: string;
  serverId: string;
  channelId: string;
  name: string;
  token: string;
  avatar?: string;
  createdAt: string;
}

export interface WebhookLog {
  id: string;
  webhookId: string;
  statusCode: number;
  content?: string;
  error?: string;
  retries: number;
  createdAt: string;
}
