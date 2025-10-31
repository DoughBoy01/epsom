import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Filter, Grid, List, Play, Heart, Camera, Sparkles } from 'lucide-react';

import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import GalleryItem from './GalleryItem';
import MediaLightbox from './MediaLightbox';
import GalleryFilter from './GalleryFilter';
import TestimonialCarousel from './TestimonialCarousel';

// Define the MediaItem type
export interface MediaItem {
  id: string;
  title: string;
  description?: string;
  media_type: 'image' | 'video' | '360';
  media_url: string;
  thumbnail_url: string;
  location?: string;
  capture_date: string;
  camp_id: string;
  created_at: string;
  featured?: boolean;
}

// Group type for displaying media in sections
interface MediaGroup {
  id: string;
  title: string;
  items: MediaItem[];
}

const Gallery = () => {
  const { t } = useTranslation();
  const { student, camp } = useStudentStore();
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MediaItem[]>([]);
  const [featuredItems, setFeaturedItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mediaGroups, setMediaGroups] = useState<MediaGroup[]>([]);
  
  // Fetch media items
  useEffect(() => {
    const fetchMediaItems = async () => {
      if (!student?.camp_id) return;

      try {
        setLoading(true);
        setError(null);
        
        // Fetch from the dedicated media_items table
        const { data, error } = await supabase
          .from('media_items')
          .select('*')
          .eq('camp_id', student.camp_id);
        
        if (error) throw error;
        
        const items = data as MediaItem[] || [];
        
        // Mark some items as featured for showcase
        const enhancedItems = items.map((item, index) => ({
          ...item,
          featured: index % 5 === 0 // Mark every 5th item as featured
        }));
        
        // Set featured items
        const featured = enhancedItems.filter(item => item.featured);
        setFeaturedItems(featured);
        
        // Group items by media type for categorized display
        const videoItems = enhancedItems.filter(item => item.media_type === 'video');
        const imageItems = enhancedItems.filter(item => item.media_type === 'image');
        const view360Items = enhancedItems.filter(item => item.media_type === '360');
        
        // Create groups
        const groups: MediaGroup[] = [];
        
        if (featured.length > 0) {
          groups.push({
            id: 'featured',
            title: 'Featured Highlights',
            items: featured
          });
        }
        
        if (videoItems.length > 0) {
          groups.push({
            id: 'videos',
            title: 'Camp Videos',
            items: videoItems
          });
        }
        
        if (imageItems.length > 0) {
          groups.push({
            id: 'photos',
            title: 'Photo Gallery',
            items: imageItems
          });
        }
        
        if (view360Items.length > 0) {
          groups.push({
            id: '360',
            title: '360° Experiences',
            items: view360Items
          });
        }
        
        setMediaGroups(groups);
        setMediaItems(enhancedItems);
        setFilteredItems(enhancedItems);
      } catch (error) {
        console.error('Error fetching media items:', error);
        setError('Failed to load media items. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchMediaItems();
  }, [student]);
  
  // Handle search and filter
  useEffect(() => {
    let result = [...mediaItems];
    
    // Apply search
    if (searchQuery) {
      result = result.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Apply type filter
    if (activeFilter) {
      result = result.filter(item => item.media_type === activeFilter);
    }
    
    setFilteredItems(result);
  }, [searchQuery, activeFilter, mediaItems]);
  
  const handleOpenLightbox = (item: MediaItem) => {
    setSelectedItem(item);
  };
  
  const handleCloseLightbox = () => {
    setSelectedItem(null);
  };
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <Camera size={24} className="mr-2 text-burgundy" />
        {t('gallery.title', 'Media Gallery')}
      </h1>
      
      {/* Camp information */}
      {camp && (
        <div className="bg-gradient-to-r from-navy to-navy-light text-white rounded-xl shadow-md p-5 mb-6 transform transition-all duration-300 hover:shadow-lg">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-4 backdrop-blur-sm">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-lg">{t('gallery.viewingMedia', 'Viewing media for:')} {camp.name}</p>
              <p className="text-white/80 text-sm mt-1">Capturing wonderful moments and memories from the camp experience</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Featured showcase (carousel) */}
      {!loading && featuredItems.length > 0 && !searchQuery && !activeFilter && (
        <div className="mb-8 bg-white rounded-xl shadow-md overflow-hidden transform transition-all duration-300 hover:shadow-xl">
          <div className="relative aspect-video overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent z-10" />
            <img 
              src={featuredItems[0].thumbnail_url} 
              alt={featuredItems[0].title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {featuredItems[0].media_type === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white transform transition-transform duration-500 group-hover:scale-110 hover:bg-white/30">
                  <Play size={36} className="text-white ml-1" />
                </div>
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 p-6 z-20">
              <div className="inline-flex items-center bg-burgundy/80 text-white text-xs font-bold py-1 px-3 rounded-full mb-2 backdrop-blur-sm">
                <Heart size={12} className="mr-1" />
                Featured
              </div>
              <h2 className="text-white text-2xl font-bold">{featuredItems[0].title}</h2>
              {featuredItems[0].description && (
                <p className="text-white/90 mt-2">{featuredItems[0].description}</p>
              )}
              <button 
                onClick={() => handleOpenLightbox(featuredItems[0])}
                className="mt-4 bg-white text-navy px-5 py-2 rounded-lg font-bold hover:bg-white/90 transition-colors inline-flex items-center transform transition-transform hover:scale-105"
              >
                {featuredItems[0].media_type === 'video' ? 'Watch Video' : 'View Fullscreen'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Search and filter bar */}
      <div className="bg-white rounded-xl shadow-md p-5 mb-6 transform transition-all duration-300 hover:shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('gallery.searchMedia', 'Search media...')}
              className="input pl-10 rounded-lg border-gray-200 focus:border-navy focus:ring-2 focus:ring-navy/20 transition-all"
            />
          </div>
          
          <div className="flex space-x-3">
            <GalleryFilter 
              activeFilter={activeFilter} 
              setActiveFilter={setActiveFilter} 
            />
            
            <div className="flex bg-gray-100 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'} transition-colors`}
                aria-label={t('gallery.gridView', 'Grid View')}
              >
                <Grid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-200'} transition-colors`}
                aria-label={t('gallery.listView', 'List View')}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Error message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 rounded-r-lg animate-fade-in">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Gallery content */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-lg aspect-square mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        searchQuery || activeFilter ? (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              : "space-y-4"
          }>
            {filteredItems.map((item) => (
              <GalleryItem 
                key={item.id} 
                item={item} 
                viewMode={viewMode}
                onClick={() => handleOpenLightbox(item)}
              />
            ))}
          </div>
        ) : (
          // Show grouped content when not searching or filtering
          <div className="space-y-10">
            {mediaGroups.map((group) => (
              <div key={group.id} className="animate-fade-in">
                <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center">
                  {group.id === 'featured' && <Heart size={20} className="mr-2 text-burgundy" />}
                  {group.id === 'videos' && <Play size={20} className="mr-2 text-navy" />}
                  {group.title}
                </h2>
                
                <div className={
                  viewMode === 'grid' 
                    ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                    : "space-y-4"
                }>
                  {group.items.map((item) => (
                    <GalleryItem 
                      key={item.id} 
                      item={item} 
                      viewMode={viewMode}
                      onClick={() => handleOpenLightbox(item)}
                      featured={group.id === 'featured'}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">
            {searchQuery || activeFilter
              ? t('gallery.noMediaMatch', 'No media items match your search or filter.')
              : t('gallery.noMedia', 'No media items available for this camp.')}
          </p>
        </div>
      )}
      
      {/* Testimonials Section */}
      {!loading && !searchQuery && !activeFilter && (
        <div className="mt-16 mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Sparkles size={22} className="mr-2 text-burgundy" />
            Parent Testimonials
          </h2>
          <TestimonialCarousel />
        </div>
      )}
      
      {/* Lightbox for full-size viewing */}
      {selectedItem && (
        <MediaLightbox 
          item={selectedItem} 
          onClose={handleCloseLightbox}
          items={filteredItems}
        />
      )}
    </div>
  );
};

export default Gallery;