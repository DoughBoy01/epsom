import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';

import type { Activity } from '../../lib/supabase';

interface ActivityCardProps {
  activity: Activity;
  fullSize?: boolean;
}

const ActivityCard = ({ activity, fullSize = false }: ActivityCardProps) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  
  const formatTime = (isoString: string) => {
    return format(new Date(isoString), 'h:mm a');
  };
  
  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 ${expanded ? 'ring-2 ring-navy' : ''}`}>
      {/* Image */}
      {activity.image_url && (
        <div className={`relative ${fullSize ? 'h-64' : 'h-40'} overflow-hidden`}>
          <img
            src={activity.image_url}
            alt={activity.title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
            <h3 className="text-white font-bold text-lg">{activity.title}</h3>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="p-4">
        {!activity.image_url && <h3 className="font-bold text-lg mb-2">{activity.title}</h3>}
        
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center">
            <MapPin size={16} className="mr-1 text-burgundy" />
            <span>{activity.location}</span>
          </div>
          <div className="flex items-center">
            <Clock size={16} className="mr-1 text-navy" />
            <span>{formatTime(activity.start_time)} - {formatTime(activity.end_time)}</span>
          </div>
        </div>
        
        <div className={`${(expanded || !fullSize) ? 'block' : 'line-clamp-2'} text-gray-700`}>
          {activity.description}
        </div>
        
        {fullSize && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-3 flex items-center text-navy text-sm font-medium"
          >
            {expanded ? (
              <>
                <ChevronUp size={16} className="mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown size={16} className="mr-1" />
                Show more
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ActivityCard;