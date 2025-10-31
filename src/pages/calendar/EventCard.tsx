import { format } from 'date-fns';
import { MapPin, Clock, CalendarPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { CalendarEvent } from '../../lib/supabase';

interface EventCardProps {
  event: CalendarEvent;
}

const EventCard = ({ event }: EventCardProps) => {
  const { t } = useTranslation();
  
  const formatTime = (isoString: string) => {
    return format(new Date(isoString), 'h:mm a');
  };
  
  const formatDate = (isoString: string) => {
    return format(new Date(isoString), 'EEE, MMM d');
  };
  
  return (
    <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow p-3">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium text-lg">{event.title}</h3>
          
          <div className="mt-2 space-y-1 text-sm text-gray-600">
            <div className="flex items-center">
              <Clock size={16} className="mr-2 text-navy" />
              {event.all_day ? (
                <span>All day</span>
              ) : (
                <span>
                  {formatTime(event.start_time)} - {formatTime(event.end_time)}
                </span>
              )}
            </div>
            
            <div className="flex items-center">
              <CalendarPlus size={16} className="mr-2 text-navy" />
              <span>{formatDate(event.start_time)}</span>
            </div>
            
            {event.location && (
              <div className="flex items-center">
                <MapPin size={16} className="mr-2 text-burgundy" />
                <span>{event.location}</span>
              </div>
            )}
          </div>
          
          {event.description && (
            <p className="mt-2 text-sm text-gray-700">{event.description}</p>
          )}
        </div>
        
        <button
          className="text-sm text-navy hover:text-navy-light font-medium"
          aria-label={t('calendar.addToCalendar')}
        >
          <CalendarPlus size={18} />
        </button>
      </div>
    </div>
  );
};

export default EventCard;