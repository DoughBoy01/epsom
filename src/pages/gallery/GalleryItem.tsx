import { format } from 'date-fns';
import { Image, Video, Play, MapPin, Calendar, Heart, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { MediaItem } from './Gallery';

interface GalleryItemProps {
  item: MediaItem;
  viewMode: 'grid' | 'list';
  onClick: () => void;
  featured?: boolean;
}

const GalleryItem = ({ item, viewMode, onClick, featured = false }: GalleryItemProps) => {
  const { t } = useTranslation();
  
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };
  
  // Get appropriate icon based on media type
  const MediaTypeIcon = () => {
    switch(item.media_type) {
      case 'video':
        return <Video size={18} className="text-burgundy" />;
      case '360':
        return <div className="px-1 text-xs font-bold text-white bg-burgundy rounded-full w-5 h-5 flex items-center justify-center">360</div>;
      default:
        return <Image size={18} className="text-navy" />;
    }
  };
  
  if (viewMode === 'grid') {
    return (
      <div 
        className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group transform hover:-translate-y-2 ${
          featured ? 'ring-2 ring-burgundy/70' : ''
        }`}
        onClick={onClick}
      >
        <div className="aspect-square relative overflow-hidden">
          {/* Thumbnail image with lazy loading */}
          <img
            src={item.thumbnail_url}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Play button overlay for videos - MOVED TO TOP LAYER */}
          {item.media_type === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center z-30">
              <div className="bg-black/30 backdrop-blur-sm rounded-full p-3 scale-90 opacity-80 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                <Play size={28} className="text-white" />
              </div>
            </div>
          )}
          
          {/* Gradient overlay - REDUCED OPACITY for better button visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
          
          {/* Media type badge */}
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-md z-20">
            <MediaTypeIcon />
          </div>
          
          {/* Featured badge */}
          {featured && (
            <div className="absolute top-2 left-2 bg-burgundy/80 text-white text-xs font-bold py-1 px-2 rounded-full flex items-center backdrop-blur-sm z-20">
              <Heart size={12} className="mr-1" />
              Featured
            </div>
          )}
          
          {/* Hover info - POSITIONED BELOW for mobile accessibility */}
          <div className="absolute bottom-0 left-0 right-0 p-3 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-20 bg-black/50 backdrop-blur-sm">
            <p className="text-sm font-medium truncate">{item.title}</p>
            {item.location && (
              <p className="text-xs opacity-80 flex items-center mt-1">
                <MapPin size={10} className="mr-1" />
                {item.location}
              </p>
            )}
          </div>
        </div>
        
        <div className="p-3">
          <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
          
          <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
            {item.location && (
              <div className="flex items-center">
                <MapPin size={12} className="mr-1" />
                <span className="truncate">{item.location}</span>
              </div>
            )}
            <div className="flex items-center">
              <Calendar size={12} className="mr-1" />
              <span>{formatDate(item.capture_date)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // List view
  return (
    <div 
      className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 ${
        featured ? 'ring-2 ring-burgundy/70' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex">
        <div className="w-32 h-32 sm:w-40 sm:h-40 flex-shrink-0 relative overflow-hidden group">
          <img
            src={item.thumbnail_url}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Play button overlay for videos - MOVED TO TOP LAYER */}
          {item.media_type === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center z-30">
              <div className="bg-black/30 backdrop-blur-sm rounded-full p-3 scale-90 opacity-80 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                <Play size={24} className="text-white" />
              </div>
            </div>
          )}
          
          {/* Media type badge */}
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-md z-20">
            <MediaTypeIcon />
          </div>
          
          {/* Featured badge */}
          {featured && (
            <div className="absolute top-2 left-2 bg-burgundy/80 text-white text-xs font-bold py-1 px-2 rounded-full flex items-center backdrop-blur-sm z-20">
              <Heart size={12} className="mr-1" />
              Featured
            </div>
          )}
        </div>
        
        <div className="p-4 flex-1">
          <h3 className="font-medium text-gray-900 group-hover:text-navy">{item.title}</h3>
          
          {item.description && (
            <p className="text-gray-600 text-sm mt-1 line-clamp-2">{item.description}</p>
          )}
          
          <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-2">
            {item.location && (
              <div className="flex items-center">
                <MapPin size={12} className="mr-1" />
                <span>{item.location}</span>
              </div>
            )}
            <div className="flex items-center">
              <Calendar size={12} className="mr-1" />
              <span>{formatDate(item.capture_date)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GalleryItem;