import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, Download, Maximize, ThumbsUp, Share2, Volume2, Heart, Star } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';

import { MediaItem } from './Gallery';

interface MediaLightboxProps {
  item: MediaItem;
  onClose: () => void;
  items: MediaItem[];
}

const MediaLightbox = ({ item, onClose, items }: MediaLightboxProps) => {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentItem, setCurrentItem] = useState<MediaItem>(item);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [youtubeError, setYoutubeError] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [liked, setLiked] = useState<boolean>(false);
  
  // Find the index of the current item in the items array
  useEffect(() => {
    const index = items.findIndex(i => i.id === item.id);
    setCurrentIndex(index >= 0 ? index : 0);
    setCurrentItem(item);
    setIsLoading(true);
    setYoutubeError(false);
  }, [item, items]);
  
  // Auto-hide controls after inactivity
  useEffect(() => {
    if (!showControls) return;
    
    const timeout = setTimeout(() => {
      setShowControls(false);
    }, 3000);
    
    return () => clearTimeout(timeout);
  }, [showControls]);
  
  const handleMouseMove = () => {
    setShowControls(true);
  };
  
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setCurrentItem(items[currentIndex - 1]);
      setIsLoading(true);
      setYoutubeError(false);
      setShowControls(true);
    }
  };
  
  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentItem(items[currentIndex + 1]);
      setIsLoading(true);
      setYoutubeError(false);
      setShowControls(true);
    }
  };
  
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentIndex, onClose]);
  
  // Handle touch swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };
  
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    if (isLeftSwipe) {
      handleNext();
    }
    
    if (isRightSwipe) {
      handlePrevious();
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  };
  
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMMM d, yyyy');
  };
  
  const toggleLike = () => {
    setLiked(!liked);
  };
  
  // Helper function to extract YouTube video ID from various YouTube URL formats
  const getYoutubeVideoId = (url: string): string | null => {
    // Handles different YouTube URL formats
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };
  
  // Helper function to check if a URL is a YouTube video
  const isYoutubeUrl = (url: string): boolean => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };
  
  // Handle YouTube iframe load error
  const handleYoutubeError = () => {
    setYoutubeError(true);
    setIsLoading(false);
  };
  
  // Render the appropriate media content based on type and source
  const renderMediaContent = () => {
    if (currentItem.media_type === 'video') {
      // Check if it's a YouTube video
      if (isYoutubeUrl(currentItem.media_url)) {
        const videoId = getYoutubeVideoId(currentItem.media_url);
        if (videoId) {
          if (youtubeError) {
            return (
              <div className="flex flex-col items-center justify-center p-8 bg-gray-800 rounded-lg">
                <p className="text-white mb-4">Unable to load YouTube video</p>
                <a 
                  href={currentItem.media_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Watch on YouTube
                </a>
                <p className="mt-4 text-sm text-gray-400">
                  The video cannot be embedded due to security restrictions or network issues
                </p>
              </div>
            );
          }
          
          return (
            <div className="relative w-full max-w-4xl" style={{ paddingBottom: '56.25%' }}> {/* 16:9 aspect ratio */}
              <iframe 
                className="absolute top-0 left-0 w-full h-full rounded-lg"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
                title={currentItem.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setIsLoading(false)}
                onError={handleYoutubeError}
              ></iframe>
            </div>
          );
        }
      }
      
      // Regular video file
      return (
        <video
          src={currentItem.media_url}
          controls
          autoPlay
          className="max-h-[80vh] max-w-full rounded-lg shadow-xl"
          onLoadedData={() => setIsLoading(false)}
          onError={() => setIsLoading(false)}
        ></video>
      );
    } else if (currentItem.media_type === '360') {
      return (
        <div className="text-white flex flex-col items-center">
          <div className="bg-navy/70 px-4 py-2 rounded mb-4 backdrop-blur-sm flex items-center">
            <Volume2 size={18} className="mr-2" />
            <span className="text-sm">360° interactive view - Drag to explore</span>
          </div>
          <img
            src={currentItem.media_url}
            alt={currentItem.title}
            className="max-h-[80vh] max-w-full rounded-lg shadow-2xl"
            onLoad={() => setIsLoading(false)}
            onError={() => setIsLoading(false)}
          />
        </div>
      );
    } else {
      // Regular image
      return (
        <img
          src={currentItem.media_url}
          alt={currentItem.title}
          className="max-h-[80vh] max-w-full rounded-lg shadow-2xl"
          onLoad={() => setIsLoading(false)}
          onError={() => setIsLoading(false)}
        />
      );
    }
  };
  
  return (
    <div 
      className="fixed inset-0 z-50 bg-black bg-opacity-95 flex flex-col"
      onMouseMove={handleMouseMove}
    >
      {/* Header */}
      <div className={`px-4 py-3 flex justify-between text-white transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <h3 className="text-lg font-medium truncate">{currentItem.title}</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          aria-label="Close"
        >
          <X size={24} />
        </button>
      </div>
      
      {/* Media content */}
      <div className="flex-1 flex items-center justify-center relative p-4"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
          </div>
        )}
        
        {/* Previous button */}
        {currentIndex > 0 && (
          <button
            onClick={handlePrevious}
            className={`absolute left-4 p-3 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-70 transition-all duration-300 z-10 ${showControls ? 'opacity-100' : 'opacity-0'}`}
            aria-label="Previous"
          >
            <ChevronLeft size={28} />
          </button>
        )}
        
        {/* Media display */}
        <div className="transform transition-transform duration-500 ease-out">
          {renderMediaContent()}
        </div>
        
        {/* Next button */}
        {currentIndex < items.length - 1 && (
          <button
            onClick={handleNext}
            className={`absolute right-4 p-3 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-70 transition-all duration-300 z-10 ${showControls ? 'opacity-100' : 'opacity-0'}`}
            aria-label="Next"
          >
            <ChevronRight size={28} />
          </button>
        )}
      </div>
      
      {/* Footer with details */}
      <div className={`p-4 bg-black/70 backdrop-blur-sm text-white transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
          <div className="mb-4 sm:mb-0">
            <h4 className="font-medium text-lg">{currentItem.title}</h4>
            {currentItem.description && (
              <p className="text-sm text-white/80 mt-1">{currentItem.description}</p>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-300 mt-2">
              {currentItem.location && (
                <div className="flex items-center">
                  <MapPin size={16} className="mr-1" />
                  <span>{currentItem.location}</span>
                </div>
              )}
              <div className="flex items-center">
                <Calendar size={16} className="mr-1" />
                <span>{formatDate(currentItem.capture_date)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={toggleLike}
              className={`p-2 rounded-full ${liked ? 'bg-burgundy text-white' : 'bg-white/10 text-white hover:bg-white/20'} transition-colors`}
            >
              <ThumbsUp size={20} />
            </button>
            
            <button className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors">
              <Share2 size={20} />
            </button>
            
            {isYoutubeUrl(currentItem.media_url) && currentItem.media_type === 'video' ? (
              <a 
                href={currentItem.media_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center bg-white/10 hover:bg-white/20 rounded-md px-3 py-2 text-sm font-medium transition-colors"
              >
                <Maximize size={16} className="mr-2" />
                Full Screen
              </a>
            ) : (
              <button className="flex items-center bg-white/10 hover:bg-white/20 rounded-md px-3 py-2 text-sm font-medium transition-colors">
                <Download size={16} className="mr-2" />
                {t('gallery.download', 'Download')}
              </button>
            )}
          </div>
        </div>
        
        {/* Pagination indicator */}
        <div className="mt-4 flex justify-center">
          <div className="bg-white/10 rounded-full px-3 py-1">
            <p className="text-sm text-gray-300">
              {currentIndex + 1} of {items.length}
            </p>
          </div>
        </div>
        
        {/* Thumbnail navigation */}
        {items.length > 1 && (
          <div className="mt-4 hidden md:flex overflow-auto space-x-2 pb-2 no-scrollbar">
            {items.slice(Math.max(0, currentIndex - 2), Math.min(items.length, currentIndex + 3)).map((navItem, idx) => (
              <button
                key={navItem.id}
                onClick={() => {
                  setCurrentIndex(items.findIndex(i => i.id === navItem.id));
                  setCurrentItem(navItem);
                  setIsLoading(true);
                  setYoutubeError(false);
                  setShowControls(true);
                }}
                className={`relative flex-shrink-0 h-16 w-16 rounded overflow-hidden border-2 transition-all ${
                  currentItem.id === navItem.id 
                    ? 'border-white scale-105' 
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img 
                  src={navItem.thumbnail_url} 
                  alt={navItem.title}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLightbox;