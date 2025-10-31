import { useState, useEffect, useRef } from 'react';
import { Play, ChevronLeft, ChevronRight, X, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import { MediaItem } from '../gallery/Gallery';
import { Link } from 'react-router-dom';

const ActivityHighlight = () => {
  const { student } = useStudentStore();
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef<NodeJS.Timeout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  
  useEffect(() => {
    const fetchHighlightMedia = async () => {
      if (!student?.camp_id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Fetch recent media items for this camp
        const { data, error } = await supabase
          .from('media_items')
          .select('*')
          .eq('camp_id', student.camp_id)
          .order('created_at', { ascending: false })
          .limit(5);
          
        if (error) throw error;
        
        // If we have real data, use it
        if (data && data.length > 0) {
          setMediaItems(data as MediaItem[]);
        } else {
          // Otherwise, use mock data
          const mockHighlights: MediaItem[] = [
            {
              id: 'highlight1',
              title: 'Swimming Competition Winners',
              description: 'Congratulations to all participants in our swimming competition!',
              media_type: 'image',
              media_url: 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg',
              thumbnail_url: 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg',
              location: 'Swimming Pool',
              capture_date: new Date().toISOString(),
              camp_id: student.camp_id,
              created_at: new Date().toISOString()
            },
            {
              id: 'highlight2',
              title: 'Art Workshop Creations',
              description: 'Beautiful artwork created during our painting workshop',
              media_type: 'image',
              media_url: 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg',
              thumbnail_url: 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg',
              location: 'Art Studio',
              capture_date: new Date().toISOString(),
              camp_id: student.camp_id,
              created_at: new Date().toISOString()
            },
            {
              id: 'highlight3',
              title: 'Team Building Activities',
              description: 'Students working together to solve challenges',
              media_type: 'video',
              media_url: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
              thumbnail_url: 'https://images.pexels.com/photos/3771836/pexels-photo-3771836.jpeg',
              location: 'Recreation Hall',
              capture_date: new Date().toISOString(),
              camp_id: student.camp_id,
              created_at: new Date().toISOString()
            }
          ];
          setMediaItems(mockHighlights);
        }
      } catch (error) {
        console.error('Error fetching highlight media:', error);
        setError('Failed to load media highlights');
      } finally {
        setLoading(false);
      }
    };
    
    fetchHighlightMedia();
  }, [student]);
  
  // Auto-rotation - only when not playing videos
  useEffect(() => {
    // Clear any existing interval
    if (autoRotateRef.current) {
      clearInterval(autoRotateRef.current);
      autoRotateRef.current = null;
    }
    
    // Don't auto-rotate if playing video or there's only 1 or 0 items
    if (playing || mediaItems.length <= 1) return;
    
    // Set up new interval for auto-rotation
    autoRotateRef.current = setInterval(() => {
      setCurrentIndex(prevIndex => 
        prevIndex === mediaItems.length - 1 ? 0 : prevIndex + 1
      );
    }, 6000); // Change every 6 seconds
    
    // Cleanup interval on component unmount
    return () => {
      if (autoRotateRef.current) {
        clearInterval(autoRotateRef.current);
        autoRotateRef.current = null;
      }
    };
  }, [playing, mediaItems.length]);
  
  // Reset video state when changing slides
  useEffect(() => {
    setPlaying(false);
  }, [currentIndex]);
  
  // Handle touch swipe for mobile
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
      goToNext();
    }
    
    if (isRightSwipe) {
      goToPrevious();
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  };
  
  const goToPrevious = () => {
    const newIndex = currentIndex === 0 ? mediaItems.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };
  
  const goToNext = () => {
    const newIndex = currentIndex === mediaItems.length - 1 ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };
  
  // Extract YouTube video ID from URL (supporting multiple formats)
  const getYoutubeVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube-nocookie\.com\/embed\/)([^&\?\/]+)/,
      /(?:youtube\.com\/embed\/)([^&\?\/]+)/,
      /(?:youtube\.com\/v\/)([^&\?\/]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) return match[1];
    }
    
    return null;
  };
  
  // Check if a URL is a YouTube video
  const isYoutubeUrl = (url: string): boolean => {
    return url.includes('youtube.com') || 
           url.includes('youtu.be') ||
           url.includes('youtube-nocookie.com');
  };
  
  // Toggle play state for videos
  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (currentIndex >= mediaItems.length) return;
    const currentItem = mediaItems[currentIndex];
    
    if (currentItem.media_type !== 'video') return;
    setPlaying(!playing);
    
    // For native video element
    if (!isYoutubeUrl(currentItem.media_url) && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(err => {
          console.error('Error playing video:', err);
          setError('Could not play video. It may require interaction first.');
        });
      } else {
        videoRef.current.pause();
      }
    }
  };
  
  // Toggle mute state
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMuted(!muted);
    
    if (videoRef.current) {
      videoRef.current.muted = !muted;
    }
  };
  
  // Close the currently playing video
  const closeVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPlaying(false);
  };
  
  if (loading) {
    return (
      <div className="bg-gray-100 rounded-lg h-60 animate-pulse"></div>
    );
  }
  
  if (mediaItems.length === 0) {
    return (
      <div className="bg-gray-100 rounded-lg p-4 text-center text-gray-500">
        No media highlights available
      </div>
    );
  }

  const currentItem = mediaItems[currentIndex];
  const isVideo = currentItem.media_type === 'video';
  const isYoutubeVideo = isVideo && isYoutubeUrl(currentItem.media_url);
  const youtubeId = isYoutubeVideo ? getYoutubeVideoId(currentItem.media_url) : null;
  
  return (
    <div 
      ref={containerRef} 
      className="rounded-lg overflow-hidden shadow-md relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500 text-white p-2 text-sm z-40 text-center">
          {error}
        </div>
      )}
      
      <div className="relative aspect-video group">
        {/* YouTube Video Player */}
        {isYoutubeVideo && playing && youtubeId && (
          <div className="absolute inset-0 z-20 bg-black">
            <iframe 
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&controls=1&mute=${muted ? 1 : 0}&playsinline=1&rel=0&showinfo=0`}
              title={currentItem.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            ></iframe>
            
            {/* Video Controls Overlay */}
            <div className="absolute top-2 right-2 flex space-x-2 z-30">
              <button
                onClick={toggleMute}
                className="p-2 bg-black/70 text-white rounded-full hover:bg-black/90 transition-colors"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                onClick={closeVideo}
                className="p-2 bg-black/70 text-white rounded-full hover:bg-black/90 transition-colors"
                aria-label="Close video"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* External Link */}
            <div className="absolute bottom-2 left-2 z-30">
              <a 
                href={`https://www.youtube.com/watch?v=${youtubeId}`}
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center bg-black/70 text-white text-xs px-2 py-1 rounded-full hover:bg-black/90 transition-colors"
                onClick={e => e.stopPropagation()}
              >
                <ExternalLink size={14} className="mr-1" />
                Watch on YouTube
              </a>
            </div>
          </div>
        )}
        
        {/* Native Video Player */}
        {isVideo && !isYoutubeVideo && playing && (
          <div className="absolute inset-0 z-20 bg-black flex items-center justify-center">
            <video
              ref={videoRef}
              src={currentItem.media_url}
              autoPlay
              controls
              muted={muted}
              playsInline
              className="max-w-full max-h-full"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onError={() => {
                setError('Error playing video. Format may not be supported.');
                setPlaying(false);
              }}
              onClick={(e) => e.stopPropagation()}
            ></video>
            
            {/* Video Controls Overlay */}
            <div className="absolute top-2 right-2 flex space-x-2 z-30">
              <button
                onClick={toggleMute}
                className="p-2 bg-black/70 text-white rounded-full hover:bg-black/90 transition-colors"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                onClick={closeVideo}
                className="p-2 bg-black/70 text-white rounded-full hover:bg-black/90 transition-colors"
                aria-label="Close video"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        )}
        
        {/* Image or Video Thumbnail (when not playing) */}
        {!playing && (
          <>
            <img 
              src={currentItem.thumbnail_url}
              alt={currentItem.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            
            {/* Video play button - CHANGED z-index to ensure it's above other elements */}
            {isVideo && (
              <button
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center z-30"
                aria-label="Play video"
              >
                <div className="w-16 h-16 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white shadow-lg transform transition-transform duration-300 hover:scale-110 hover:bg-black/60">
                  <Play size={28} className="text-white ml-1" />
                </div>
              </button>
            )}
            
            {/* Gradient overlay - ADJUSTED opacity for better visibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
            
            {/* Text overlay - REPOSITIONED to bottom area only, allowing room for play button */}
            <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
              <h3 className="text-white text-xl font-bold leading-tight">{currentItem.title}</h3>
              {currentItem.description && (
                <p className="text-white/80 text-sm mt-1 line-clamp-1">{currentItem.description}</p>
              )}
              
              <div className="flex items-center text-white/70 text-xs mt-1">
                <span>{format(new Date(currentItem.capture_date), 'MMMM d, yyyy')}</span>
                {currentItem.location && (
                  <>
                    <span className="mx-2">•</span>
                    <span>{currentItem.location}</span>
                  </>
                )}
              </div>
              
              <Link 
                to="/gallery" 
                className="inline-flex items-center text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-full backdrop-blur-sm text-white mt-2 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                View in gallery
              </Link>
            </div>
            
            {/* Navigation buttons - only show when multiple items and not playing */}
            {mediaItems.length > 1 && (
              <>
                <button 
                  onClick={goToPrevious}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 bg-white/30 hover:bg-white/50 rounded-full text-navy z-20 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm"
                  aria-label="Previous highlight"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={goToNext}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-white/30 hover:bg-white/50 rounded-full text-navy z-20 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm"
                  aria-label="Next highlight"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </>
        )}
      </div>
      
      {/* Dots indicator - only show when multiple items and not playing */}
      {mediaItems.length > 1 && !playing && (
        <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 z-30 flex space-x-2">
          {mediaItems.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-white w-5' : 'bg-white/60 hover:bg-white/80'
              }`}
              aria-label={`Go to highlight ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityHighlight;