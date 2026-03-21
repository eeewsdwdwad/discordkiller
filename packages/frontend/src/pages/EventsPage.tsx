import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useEventStore } from '../stores/eventStore';
import { useServerStore } from '../stores/serverStore';
import { EventCard } from '../components/EventCard';
import { CreateEventModal } from '../components/CreateEventModal';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '../components/Button';

export const EventsPage = () => {
  const { serverId } = useParams<{ serverId: string }>();
  const { events, loading, fetchServerEvents } = useEventStore();
  const currentServer = useServerStore((state) => state.currentServer);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    if (serverId) {
      const params = filter === 'upcoming' ? { upcoming: true } : filter === 'past' ? { past: true } : {};
      fetchServerEvents(serverId, params);
    }
  }, [serverId, filter, fetchServerEvents]);

  const upcomingEvents = events.filter((e) => new Date(e.startTime) > new Date());
  const pastEvents = events.filter((e) => new Date(e.startTime) <= new Date());

  return (
    <div className="flex-1 flex flex-col bg-background-primary">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border-primary p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-text-primary" />
            <h1 className="text-2xl font-bold text-text-primary">Events</h1>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Event
          </Button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded transition-colors ${
              filter === 'upcoming'
                ? 'bg-primary-500 text-white'
                : 'bg-background-tertiary text-text-secondary hover:bg-background-hover'
            }`}
          >
            Upcoming ({upcomingEvents.length})
          </button>
          <button
            onClick={() => setFilter('past')}
            className={`px-4 py-2 rounded transition-colors ${
              filter === 'past'
                ? 'bg-primary-500 text-white'
                : 'bg-background-tertiary text-text-secondary hover:bg-background-hover'
            }`}
          >
            Past ({pastEvents.length})
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded transition-colors ${
              filter === 'all'
                ? 'bg-primary-500 text-white'
                : 'bg-background-tertiary text-text-secondary hover:bg-background-hover'
            }`}
          >
            All ({events.length})
          </button>
        </div>
      </div>

      {/* Events list */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-text-secondary">Loading events...</div>
          </div>
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Calendar className="w-16 h-16 text-text-muted mb-4" />
            <h2 className="text-xl font-semibold text-text-secondary mb-2">No events yet</h2>
            <p className="text-text-muted mb-4">
              Create your first event to get started
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => window.location.href = `/events/${event.id}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create event modal */}
      {showCreateModal && currentServer && (
        <CreateEventModal
          serverId={currentServer.id}
          channels={currentServer.channels || []}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
};
