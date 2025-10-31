import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, Calendar } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Event type definition
interface Event {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  location: string | null;
  user_id: string;
  event_type_id: string | null;
  camp_id: string | null;
  created_at: string;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

const EventManagement = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  // Fetch camps for the dropdown filter
  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const { data, error } = await supabase
          .from('camps')
          .select('id, name')
          .eq('archived', false)
          .order('name');
        
        if (error) throw error;
        setCamps(data || []);
      } catch (error) {
        console.error('Error fetching camps:', error);
      }
    };
    
    fetchCamps();
  }, []);
  
  // Fetch events data
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('events')
          .select(`
            *,
            camps(name)
          `);
        
        // Apply camp filter
        if (selectedCamp !== 'all') {
          query = query.eq('camp_id', selectedCamp);
        }
        
        // Apply date filters
        const today = new Date().toISOString();
        if (filter === 'upcoming') {
          query = query.gte('start_time', today);
        } else if (filter === 'past') {
          query = query.lt('start_time', today);
        }
        
        // Apply search if present
        if (searchQuery) {
          query = query.ilike('title', `%${searchQuery}%`);
        }
        
        // Order by start time
        query = query.order('start_time', { ascending: true });
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        setEvents(data as Event[]);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvents();
  }, [filter, searchQuery, selectedCamp]);
  
  // Format date and time
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    });
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Get current user ID for the events
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        throw new Error('No authenticated user found');
      }
      
      const userId = sessionData.session.user.id;
      
      // Transform CSV data to match database schema
      const transformedData = data.map(row => ({
        title: row.title,
        description: row.description || null,
        start_time: row.start_time,
        end_time: row.end_time,
        location: row.location || null,
        user_id: userId,
        event_type_id: row.event_type_id || null,
        camp_id: row.camp_id || null
      }));
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('events')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state
      setEvents(prevEvents => [...prevEvents, ...(insertedData as Event[])]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading events:', error);
      return Promise.reject(error);
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'title,description,start_time,end_time,location,camp_id,event_type_id\n';
    const exampleRow = 'Swimming Competition,Annual swimming competition for all age groups,2025-07-15T09:00:00,2025-07-15T12:00:00,Swimming Pool,11111111-1111-1111-1111-111111111111,\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'events_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Event Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Create event')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Event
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
              Search Events
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter event title..."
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
            <label htmlFor="time-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar size={16} className="inline mr-1" />
              Filter by Date
            </label>
            <select
              id="time-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
            >
              <option value="all">All Events</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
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
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Camp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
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
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mt-2"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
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
              ) : events.length > 0 ? (
                events.map((event) => (
                  <tr key={event.id}>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{event.title}</div>
                        {event.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">{event.description}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.camp_id ? (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                          {camps.find(c => c.id === event.camp_id)?.name || 'Unknown Camp'}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(event.start_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.location || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View event:', event.id)}
                          className="text-navy hover:text-navy-dark"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Edit event:', event.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Delete event:', event.id)}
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
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                    No events found. Create a new event or adjust your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* CSV Upload Modal */}
      <CsvUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleCsvUpload}
        templateUrl="#"
        entityName="Events"
        requiredFields={['title', 'start_time', 'end_time']}
      />
    </div>
  );
};

export default EventManagement;