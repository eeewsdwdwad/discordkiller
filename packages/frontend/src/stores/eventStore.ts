import { create } from 'zustand';
import { Event, CreateEventData, UpdateEventData, RSVPStatus } from '../types/event';
import { eventsApi } from '../lib/api/events';

interface EventStore {
  events: Event[];
  currentEvent: Event | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchServerEvents: (serverId: string, params?: { upcoming?: boolean; past?: boolean }) => Promise<void>;
  fetchEvent: (eventId: string) => Promise<void>;
  createEvent: (serverId: string, data: CreateEventData) => Promise<Event>;
  updateEvent: (eventId: string, data: UpdateEventData) => Promise<Event>;
  deleteEvent: (eventId: string) => Promise<void>;
  rsvpToEvent: (eventId: string, status: RSVPStatus) => Promise<void>;

  // Socket handlers
  handleEventCreated: (event: Event) => void;
  handleEventUpdated: (event: Event) => void;
  handleEventDeleted: (data: { id: string }) => void;
  handleEventRSVP: (data: { eventId: string; rsvp: any }) => void;
  handleEventStarting: (data: { id: string; name: string; startTime: string; channelId?: string }) => void;

  // Utility
  clearError: () => void;
  reset: () => void;
}

export const useEventStore = create<EventStore>((set, get) => ({
  events: [],
  currentEvent: null,
  loading: false,
  error: null,

  fetchServerEvents: async (serverId, params) => {
    set({ loading: true, error: null });
    try {
      const events = await eventsApi.getServerEvents(serverId, params);
      set({ events, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch events', loading: false });
    }
  },

  fetchEvent: async (eventId) => {
    set({ loading: true, error: null });
    try {
      const event = await eventsApi.getEvent(eventId);
      set({ currentEvent: event, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to fetch event', loading: false });
    }
  },

  createEvent: async (serverId, data) => {
    set({ loading: true, error: null });
    try {
      const event = await eventsApi.createEvent(serverId, data);
      set((state) => ({
        events: [...state.events, event],
        loading: false
      }));
      return event;
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to create event', loading: false });
      throw error;
    }
  },

  updateEvent: async (eventId, data) => {
    set({ loading: true, error: null });
    try {
      const event = await eventsApi.updateEvent(eventId, data);
      set((state) => ({
        events: state.events.map((e) => (e.id === eventId ? event : e)),
        currentEvent: state.currentEvent?.id === eventId ? event : state.currentEvent,
        loading: false,
      }));
      return event;
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to update event', loading: false });
      throw error;
    }
  },

  deleteEvent: async (eventId) => {
    set({ loading: true, error: null });
    try {
      await eventsApi.deleteEvent(eventId);
      set((state) => ({
        events: state.events.filter((e) => e.id !== eventId),
        currentEvent: state.currentEvent?.id === eventId ? null : state.currentEvent,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to delete event', loading: false });
      throw error;
    }
  },

  rsvpToEvent: async (eventId, status) => {
    try {
      await eventsApi.rsvpToEvent(eventId, status);
      // RSVP update will be handled by socket event
    } catch (error: any) {
      set({ error: error.response?.data?.error || 'Failed to RSVP' });
      throw error;
    }
  },

  handleEventCreated: (event) => {
    set((state) => ({
      events: [...state.events, event],
    }));
  },

  handleEventUpdated: (event) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === event.id ? event : e)),
      currentEvent: state.currentEvent?.id === event.id ? event : state.currentEvent,
    }));
  },

  handleEventDeleted: (data) => {
    set((state) => ({
      events: state.events.filter((e) => e.id !== data.id),
      currentEvent: state.currentEvent?.id === data.id ? null : state.currentEvent,
    }));
  },

  handleEventRSVP: (data) => {
    set((state) => ({
      events: state.events.map((e) => {
        if (e.id === data.eventId) {
          const existingRsvpIndex = e.rsvps.findIndex((r) => r.userId === data.rsvp.userId);
          const newRsvps = [...e.rsvps];

          if (existingRsvpIndex >= 0) {
            newRsvps[existingRsvpIndex] = data.rsvp;
          } else {
            newRsvps.push(data.rsvp);
          }

          return { ...e, rsvps: newRsvps };
        }
        return e;
      }),
      currentEvent: state.currentEvent?.id === data.eventId
        ? {
            ...state.currentEvent,
            rsvps: (() => {
              const existingRsvpIndex = state.currentEvent.rsvps.findIndex(
                (r) => r.userId === data.rsvp.userId
              );
              const newRsvps = [...state.currentEvent.rsvps];

              if (existingRsvpIndex >= 0) {
                newRsvps[existingRsvpIndex] = data.rsvp;
              } else {
                newRsvps.push(data.rsvp);
              }

              return newRsvps;
            })(),
          }
        : state.currentEvent,
    }));
  },

  handleEventStarting: (data) => {
    // This can be used to show notifications or update UI
    console.log('Event starting:', data);
  },

  clearError: () => set({ error: null }),

  reset: () => set({ events: [], currentEvent: null, loading: false, error: null }),
}));
