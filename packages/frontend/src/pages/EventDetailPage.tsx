import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEventStore } from '../stores/eventStore';
import { useAuthStore } from '../stores/authStore';
import { format } from 'date-fns';
import {
  Calendar,
  MapPin,
  Users,
  Video,
  Radio,
  ExternalLink,
  Edit,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { RSVPStatus } from '../types/event';
import { Button } from '../components/Button';

export const EventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { currentEvent, loading, fetchEvent, rsvpToEvent, deleteEvent } = useEventStore();
  const [selectedTab, setSelectedTab] = useState<'details' | 'rsvps'>('details');

  useEffect(() => {
    if (eventId) {
      fetchEvent(eventId);
    }
  }, [eventId, fetchEvent]);

  if (loading || !currentEvent) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">Loading event...</div>
      </div>
    );
  }

  const userRsvp = currentEvent.rsvps.find((rsvp) => rsvp.userId === user?.id);
  const goingRsvps = currentEvent.rsvps.filter((rsvp) => rsvp.status === 'GOING');
  const interestedRsvps = currentEvent.rsvps.filter((rsvp) => rsvp.status === 'INTERESTED');

  const isCreator = currentEvent.creatorId === user?.id;
  const isUpcoming = new Date(currentEvent.startTime) > new Date();

  const handleRSVP = async (status: RSVPStatus) => {
    try {
      await rsvpToEvent(currentEvent.id, status);
    } catch (error) {
      console.error('Failed to RSVP:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(currentEvent.id);
        navigate(`/servers/${currentEvent.serverId}`);
      } catch (error) {
        console.error('Failed to delete event:', error);
      }
    }
  };

  const getEventIcon = () => {
    switch (currentEvent.type) {
      case 'VOICE':
        return <Video className="w-5 h-5" />;
      case 'STAGE':
        return <Radio className="w-5 h-5" />;
      case 'EXTERNAL':
        return <ExternalLink className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-background-primary">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border-primary p-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {currentEvent.coverImage && (
          <div className="h-48 rounded-lg overflow-hidden mb-4">
            <img
              src={currentEvent.coverImage}
              alt={currentEvent.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {getEventIcon()}
              <h1 className="text-2xl font-bold text-white">{currentEvent.name}</h1>
            </div>

            <div className="flex items-center gap-4 text-sm text-text-secondary mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  {format(new Date(currentEvent.startTime), 'EEEE, MMMM d, yyyy • h:mm a')}
                </span>
              </div>

              {currentEvent.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{currentEvent.location}</span>
                </div>
              )}
            </div>

            {currentEvent.channel && (
              <div className="text-sm text-text-secondary mb-3">
                Channel: #{currentEvent.channel.name}
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <img
                src={currentEvent.creator.avatar || '/default-avatar.png'}
                alt={currentEvent.creator.username}
                className="w-5 h-5 rounded-full"
              />
              <span>Hosted by {currentEvent.creator.username}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {isCreator && (
              <>
                <Button variant="secondary" size="sm">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {isUpcoming && (
          <div className="flex gap-2 mt-4">
            <Button
              variant={userRsvp?.status === 'INTERESTED' ? 'primary' : 'secondary'}
              onClick={() => handleRSVP('INTERESTED')}
            >
              Interested
            </Button>
            <Button
              variant={userRsvp?.status === 'GOING' ? 'primary' : 'secondary'}
              onClick={() => handleRSVP('GOING')}
            >
              Going
            </Button>
            {userRsvp && (
              <Button variant="secondary" onClick={() => handleRSVP('NOT_GOING')}>
                Not Going
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-background-secondary border-b border-border-primary px-4">
        <div className="flex gap-4">
          <button
            onClick={() => setSelectedTab('details')}
            className={`py-3 px-2 border-b-2 transition-colors ${
              selectedTab === 'details'
                ? 'border-primary-500 text-white'
                : 'border-transparent text-text-secondary hover:text-white'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setSelectedTab('rsvps')}
            className={`py-3 px-2 border-b-2 transition-colors ${
              selectedTab === 'rsvps'
                ? 'border-primary-500 text-white'
                : 'border-transparent text-text-secondary hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 inline mr-1" />
            RSVPs ({currentEvent.rsvps.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {selectedTab === 'details' && (
          <div className="max-w-3xl">
            {currentEvent.description && (
              <div className="bg-background-secondary rounded-lg p-4 mb-4">
                <h2 className="text-lg font-semibold text-white mb-2">Description</h2>
                <p className="text-text-secondary whitespace-pre-wrap">{currentEvent.description}</p>
              </div>
            )}

            {currentEvent.recurring && currentEvent.recurrence && (
              <div className="bg-background-secondary rounded-lg p-4">
                <h2 className="text-lg font-semibold text-white mb-2">Recurrence</h2>
                <p className="text-text-secondary">
                  Repeats every {currentEvent.recurrence.interval}{' '}
                  {currentEvent.recurrence.frequency.toLowerCase()}
                </p>
              </div>
            )}
          </div>
        )}

        {selectedTab === 'rsvps' && (
          <div className="max-w-3xl space-y-4">
            {goingRsvps.length > 0 && (
              <div className="bg-background-secondary rounded-lg p-4">
                <h2 className="text-lg font-semibold text-white mb-3">
                  Going ({goingRsvps.length})
                </h2>
                <div className="space-y-2">
                  {goingRsvps.map((rsvp) => (
                    <div key={rsvp.id} className="flex items-center gap-3">
                      <img
                        src={rsvp.user.avatar || '/default-avatar.png'}
                        alt={rsvp.user.username}
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="text-white">{rsvp.user.username}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {interestedRsvps.length > 0 && (
              <div className="bg-background-secondary rounded-lg p-4">
                <h2 className="text-lg font-semibold text-white mb-3">
                  Interested ({interestedRsvps.length})
                </h2>
                <div className="space-y-2">
                  {interestedRsvps.map((rsvp) => (
                    <div key={rsvp.id} className="flex items-center gap-3">
                      <img
                        src={rsvp.user.avatar || '/default-avatar.png'}
                        alt={rsvp.user.username}
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="text-white">{rsvp.user.username}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentEvent.rsvps.length === 0 && (
              <div className="text-center text-text-secondary py-8">
                No RSVPs yet. Be the first to respond!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
