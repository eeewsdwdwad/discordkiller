import { useState, useEffect } from 'react';
import axios from 'axios';

interface Thread {
  id: string;
  channelId: string;
  parentMessageId: string;
  name: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    messages: number;
  };
  messages?: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: {
      id: string;
      username: string;
      avatar: string | null;
    };
  }>;
}

interface Message {
  id: string;
  content: string;
  createdAt: string;
  editedAt: string | null;
  user: {
    id: string;
    username: string;
    avatar: string | null;
    status: string;
  };
}

export const useThreads = (channelId: string | null) => {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (channelId) {
      loadThreads();
    }
  }, [channelId]);

  const loadThreads = async () => {
    if (!channelId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/api/channels/${channelId}/threads`);
      setThreads(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load threads');
    } finally {
      setLoading(false);
    }
  };

  const createThread = async (messageId: string, name?: string) => {
    if (!channelId) return null;

    try {
      const response = await axios.post(
        `/api/channels/${channelId}/messages/${messageId}/threads`,
        { name: name || null }
      );
      setThreads((prev) => [response.data, ...prev]);
      return response.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to create thread');
    }
  };

  const updateThread = async (threadId: string, updates: { name?: string; archived?: boolean }) => {
    try {
      const response = await axios.patch(`/api/threads/${threadId}`, updates);
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, ...response.data } : t))
      );
      return response.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to update thread');
    }
  };

  const deleteThread = async (threadId: string) => {
    try {
      await axios.delete(`/api/threads/${threadId}`);
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to delete thread');
    }
  };

  const archiveThread = async (threadId: string) => {
    const thread = threads.find((t) => t.id === threadId);
    if (!thread) return;

    return updateThread(threadId, { archived: !thread.archived });
  };

  return {
    threads,
    loading,
    error,
    loadThreads,
    createThread,
    updateThread,
    deleteThread,
    archiveThread,
  };
};

export const useThread = (threadId: string | null) => {
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (threadId) {
      loadThread();
      loadMessages();
    }
  }, [threadId]);

  const loadThread = async () => {
    if (!threadId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/api/threads/${threadId}`);
      setThread(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load thread');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!threadId) return;

    try {
      const response = await axios.get(`/api/threads/${threadId}/messages`);
      setMessages(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load messages');
    }
  };

  const sendMessage = async (content: string) => {
    if (!threadId) return null;

    try {
      const response = await axios.post(`/api/threads/${threadId}/messages`, {
        content,
      });
      setMessages((prev) => [...prev, response.data]);
      return response.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to send message');
    }
  };

  const addMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  return {
    thread,
    messages,
    loading,
    error,
    loadThread,
    loadMessages,
    sendMessage,
    addMessage,
  };
};
