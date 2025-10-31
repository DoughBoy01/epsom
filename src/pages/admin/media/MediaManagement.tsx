import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, Image, Video, Camera } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Media item type definition
interface MediaItem {
  id: string;
  title: string;
  description: string | null;
  media_type: 'image' | 'video' | '360';
  media_url: string;
  thumbnail_url: string;
  location: string | null;
  capture_date: string;
  camp_id: string | null;
  created_at: string;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

const MediaManagement = () => {
  const [mediaItems, setMediaItems] = useState<(MediaItem & { camp_name?: string })[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'image' | 'video' | '360'>('all');
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Fetch camps for the dropdown filter
  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const { data, error } = await supabase
          .from('camps')
          .select('id, name')
          .order('name');
        
        if (error) throw error;
        setCamps(data || []);
      } catch (error) {
        console.error('Error fetching camps:', error);
      }
    };
    
    fetchCamps();
  }, []);
  
  // Fetch media items
  useEffect(() => {
    const fetchMediaItems = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('media_items')
          .select(`
            *,
            camps(name)
          `);
        
        // Apply camp filter
        if (selectedCamp !== 'all') {
          query = query.eq('camp_id', selectedCamp);
        }
        
        // Apply media type filter
        if (selectedType !== 'all') {
          query = query.eq('media_type', selectedType);
        }
        
        // Apply search if present
        if (searchQuery) {
          query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
        }
        
        // Order by capture date, newest first
        query = query.order('capture_date', { ascending: false });
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Enhance media items with camp name
        const enhancedItems = data.map(item => ({
          ...item,
          camp_name: item.camps?.name || 'None'
        }));
        
        setMediaItems(enhancedItems);
      } catch (error) {
        console.error('Error fetching media items:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMediaItems();
  }, [selectedCamp, selectedType, searchQuery]);
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get media type icon
  const getMediaTypeIcon = (type: 'image' | 'video' | '360') => {
    switch (type) {
      case 'video':
        return <Video size={16} className="text-burgundy" />;
      case '360':
        return <Camera size={16} className="text-green-600" />;
      default:
        return <Image size={16} className="text-blue-600" />;
    }
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Transform CSV data to match database schema
      const transformedData = data.map(row => ({
        title: row.title,
        description: row.description || null,
        media_type: row.media_type,
        media_url: row.media_url,
        thumbnail_url: row.thumbnail_url || row.media_url,
        location: row.location || null,
        capture_date: row.capture_date || new Date().toISOString(),
        camp_id: row.camp_id || null
      }));
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('media_items')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state with the newly inserted media items
      const newItems = insertedData.map(item => ({
        ...item,
        camp_name: camps.find(c => c.id === item.camp_id)?.name || 'None'
      }));
      
      setMediaItems(prevItems => [...newItems, ...prevItems]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading media items:', error);
      return Promise.reject(error);
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'title,description,media_type,media_url,thumbnail_url,location,capture_date,camp_id\n';
    const exampleRow = 'Swimming Competition,Students participating in swimming competition,image,https://example.com/image.jpg,https://example.com/thumbnail.jpg,Swimming Pool,2025-07-15T10:30:00,11111111-1111-1111-1111-111111111111\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'media_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Media Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Add media item')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Media
          </button>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-navy hover:bg-navy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Upload size={18} className="mr-1" />
            Import CSV
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-end space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              <Search size={16} className="inline mr-1" />
              Search Media
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or description..."
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm"
            />
          </div>
          
          <div className="w-full md:w-48">
            <label htmlFor="camp-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Filter size={16} className="inline mr-1" />
              Filter by Camp
            </label>
            <select
              id="camp-filter"
              value={selectedCamp}
              onChange={(e) => setSelectedCamp(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
            >
              <option value="all">All Camps</option>
              {camps.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {camp.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="w-full md:w-48">
            <label htmlFor="type-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Filter size={16} className="inline mr-1" />
              Filter by Type
            </label>
            <select
              id="type-filter"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
            >
              <option value="all">All Media</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
              <option value="360">360° Views</option>
            </select>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${
                viewMode === 'grid' 
                  ? 'bg-burgundy text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Grid View"
            >
              <div className="grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${
                viewMode === 'list' 
                  ? 'bg-burgundy text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="List View"
            >
              <div className="flex flex-col space-y-0.5">
                <div className="w-4 h-1 bg-current rounded-sm"></div>
                <div className="w-4 h-1 bg-current rounded-sm"></div>
                <div className="w-4 h-1 bg-current rounded-sm"></div>
              </div>
            </button>
          </div>
          
          <button
            onClick={downloadCsvTemplate}
            className="flex items-center text-burgundy hover:text-burgundy-dark whitespace-nowrap"
          >
            <Download size={18} className="mr-1" />
            Download Template
          </button>
        </div>
      </div>
      
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {loading ? (
            Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                <div className="h-40 bg-gray-200"></div>
                <div className="p-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : mediaItems.length > 0 ? (
            mediaItems.map((item) => (
              <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-40">
                  <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm rounded-full p-1">
                    {getMediaTypeIcon(item.media_type)}
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white font-medium text-sm truncate">{item.title}</p>
                    <p className="text-white/80 text-xs">{formatDate(item.capture_date)}</p>
                  </div>
                </div>
                <div className="p-3 border-t border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {item.camp_name}
                    </span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => console.log('Edit media item:', item.id)}
                        className="p-1 text-blue-600 hover:text-blue-900"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => console.log('Delete media item:', item.id)}
                        className="p-1 text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-500">
                No media items found. Add new media or adjust your search criteria.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Media
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Camp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-16 bg-gray-200 rounded mr-3"></div>
                          <div className="h-4 bg-gray-200 rounded w-36"></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-6 bg-gray-200 rounded w-24"></div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <div className="h-8 w-8 bg-gray-200 rounded"></div>
                          <div className="h-8 w-8 bg-gray-200 rounded"></div>
                          <div className="h-8 w-8 bg-gray-200 rounded"></div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : mediaItems.length > 0 ? (
                  mediaItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-16 bg-gray-100 rounded overflow-hidden">
                            <img 
                              src={item.thumbnail_url} 
                              alt={item.title} 
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.title}</div>
                            {item.description && (
                              <div className="text-sm text-gray-500 truncate max-w-xs">{item.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getMediaTypeIcon(item.media_type)}
                          <span className="ml-2 text-sm text-gray-700 capitalize">{item.media_type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.location || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(item.capture_date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.camp_id ? (
                          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                            {item.camp_name}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">Not Assigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => console.log('View media:', item.id)}
                            className="text-navy hover:text-navy-dark"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => console.log('Edit media:', item.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => console.log('Delete media:', item.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      No media items found. Add media or adjust your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* CSV Upload Modal */}
      <CsvUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleCsvUpload}
        templateUrl="#"
        entityName="Media Items"
        requiredFields={['title', 'media_type', 'media_url', 'thumbnail_url', 'capture_date']}
      />
    </div>
  );
};

export default MediaManagement;