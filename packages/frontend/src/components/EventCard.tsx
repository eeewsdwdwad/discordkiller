import { Event, RSVPStatus } from '../types/event';
import { useAuthStore } from '../stores/authStore';
import { useEventStore } from '../stores/eventStore';
import { Calendar, MapPin, Users, Video, Radio, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
  onClick?: () => void;
}

export const EventCard = ({ event, onClick }: EventCardProps) => {
  const user = useAuthStore((state) => state.user);
  const rsvpToEvent = useEventStore((state) => state.rsvpToEvent);

  const userRsvp = event.rsvps.find((rsvp) => rsvp.userId === user?.id);
  const goingCount = event.rsvps.filter((rsvp) => rsvp.status === 'GOING').length;
  const interestedCount = event.rsvps.filter((rsvp) => rsvp.status === 'INTERESTED').length;

  const handleRSVP = async (status: RSVPStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await rsvpToEvent(event.id, status);
    } catch (error) {
      console.error('Failed to RSVP:', error);
    }
  };

  const getEventIcon = () => {
    switch (event.type) {
      case 'VOICE':
        return <Video className="w-4 h-4" />;
      case 'STAGE':
        return <Radio className="w-4 h-4" />;
      case 'EXTERNAL':
        return <ExternalLink className="w-4 h-4" />;
    }
  };

  const isUpcoming = new Date(event.startTime) > new Date();
  const isPast = new Date(event.startTime) < new Date();

  return (
    <div
      onClick={onClick}
      className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-colors cursor-pointer"
    >
      {event.coverImage && (
        <div className="h-32 bg-gray-700 overflow-hidden">
          <img
            src={event.coverImage}
            alt={event.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {getEventIcon()}
              <h3 className="font-semibold text-white">{event.name}</h3>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <Calendar className="w-4 h-4" />
              <span>
                {format(new Date(event.startTime), 'MMM d, yyyy • h:mm a')}
              </span>
            </div>

            {event.location && (
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                <MapPin className="w-4 h-4" />
                <span>{event.location}</span>
              </div>
            )}

            {event.channel && (
              <div className="text-sm text-gray-400 mb-2">
                #{event.channel.name}
              </div>
            )}
          </div>

          {isPast && (
            <span className="px-2 py-1 text-xs bg-gray-700 text-gray-400 rounded">
              Past
            </span>
          )}
        </div>

        {event.description && (
          <p className="text-sm text-gray-400 mb-3 line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{goingCount} going</span>
            </div>
            {interestedCount > 0 && (
              <span>{interestedCount} interested</span>
            )}
          </div>

          {isUpcoming && (
            <div className="flex gap-2">
              <button
                onClick={(e) => handleRSVP('INTERESTED', e)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  userRsvp?.status === 'INTERESTED'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Interested
              </button>
              <button
                onClick={(e) => handleRSVP('GOING', e)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  userRsvp?.status === 'GOING'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Going
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
