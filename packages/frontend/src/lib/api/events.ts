import { api } from './client';
import { Event, EventRSVP, CreateEventData, UpdateEventData, RSVPStatus } from '../../types/event';

export const eventsApi = {
  // Get all events for a server
  getServerEvents: async (serverId: string, params?: { upcoming?: boolean; past?: boolean }) => {
    const queryParams = new URLSearchParams();
    if (params?.upcoming) queryParams.append('upcoming', 'true');
    if (params?.past) queryParams.append('past', 'true');

    const query = queryParams.toString();
    const url = `/servers/${serverId}/events${query ? `?${query}` : ''}`;

    const response = await api.get<Event[]>(url);
    return response.data;
  },

  // Get a specific event
  getEvent: async (eventId: string) => {
    const response = await api.get<Event>(`/events/${eventId}`);
    return response.data;
  },

  // Create a new event
  createEvent: async (serverId: string, data: CreateEventData) => {
    const response = await api.post<Event>(`/servers/${serverId}/events`, data);
    return response.data;
  },

  // Update an event
  updateEvent: async (eventId: string, data: UpdateEventData) => {
    const response = await api.patch<Event>(`/events/${eventId}`, data);
    return response.data;
  },

  // Delete an event
  deleteEvent: async (eventId: string) => {
    await api.delete(`/events/${eventId}`);
  },

  // RSVP to an event
  rsvpToEvent: async (eventId: string, status: RSVPStatus) => {
    const response = await api.post<EventRSVP>(`/events/${eventId}/rsvp`, { status });
    return response.data;
  },

  // Get RSVPs for an event
  getEventRSVPs: async (eventId: string, status?: RSVPStatus) => {
    const query = status ? `?status=${status}` : '';
    const response = await api.get<EventRSVP[]>(`/events/${eventId}/rsvps${query}`);
    return response.data;
  },
};
