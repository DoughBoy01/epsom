import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, Calendar, Clock, MapPin } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Activity type definition
interface Activity {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
  image_url: string | null;
  created_at: string;
  camp_id: string | null;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

const ActivityManagement = () => {
  const [activities, setActivities] = useState<(Activity & { camp_name?: string })[]>([]);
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
  
  // Fetch activities data
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('activities')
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
          query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`);
        }
        
        // Order by date
        query = query.order('start_time', { ascending: true });
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Enhance activity data with camp name
        const enhancedActivities = data.map(activity => ({
          ...activity,
          camp_name: activity.camps?.name || 'None'
        }));
        
        setActivities(enhancedActivities);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchActivities();
  }, [selectedCamp, filter, searchQuery]);
  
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
  
  // Format time only
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    });
  };
  
  // Check if activity is upcoming
  const isUpcomingActivity = (activity: Activity) => {
    const now = new Date();
    const startTime = new Date(activity.start_time);
    return startTime > now;
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Transform CSV data to match database schema
      const transformedData = data.map(row => ({
        title: row.title,
        description: row.description || null,
        location: row.location || null,
        start_time: row.start_time,
        end_time: row.end_time,
        image_url: row.image_url || null,
        camp_id: row.camp_id || null
      }));
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('activities')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state with the newly inserted activities
      const newActivities = insertedData.map(activity => ({
        ...activity,
        camp_name: camps.find(c => c.id === activity.camp_id)?.name || 'None'
      }));
      
      setActivities(prevActivities => [...newActivities, ...prevActivities]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading activities:', error);
      return Promise.reject(error);
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'title,description,location,start_time,end_time,image_url,camp_id\n';
    const exampleRow = 'Swimming Lessons,Basic swimming techniques for beginners,Swimming Pool,2025-07-15T09:00:00,2025-07-15T11:00:00,https://example.com/swimming.jpg,11111111-1111-1111-1111-111111111111\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'activities_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Activity Planning</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Add activity')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Activity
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
              Search Activities
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description or location..."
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
              <option value="all">All Activities</option>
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
                  Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Camp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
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
                        <div>
                          <div className="h-4 bg-gray-200 rounded w-36"></div>
                          <div className="h-3 bg-gray-200 rounded w-24 mt-1"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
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
              ) : activities.length > 0 ? (
                activities.map((activity) => (
                  <tr key={activity.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {activity.image_url ? (
                          <div className="flex-shrink-0 h-10 w-16 bg-gray-100 rounded overflow-hidden">
                            <img 
                              src={activity.image_url} 
                              alt={activity.title} 
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex-shrink-0 h-10 w-16 bg-gray-100 rounded flex items-center justify-center">
                            <Calendar size={20} className="text-gray-500" />
                          </div>
                        )}
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{activity.title}</div>
                          {activity.description && (
                            <div className="text-sm text-gray-500 truncate max-w-xs">{activity.description}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <MapPin size={16} className="mr-1 text-burgundy" />
                        {activity.location || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col">
                        <div className="flex items-center">
                          <Calendar size={14} className="mr-1 text-gray-400" />
                          {formatDateTime(activity.start_time).split(',')[0]}
                        </div>
                        <div className="flex items-center mt-1">
                          <Clock size={14} className="mr-1 text-gray-400" />
                          {formatTime(activity.start_time)} - {formatTime(activity.end_time)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {activity.camp_id ? (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                          {activity.camp_name}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">Not Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        isUpcomingActivity(activity) 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {isUpcomingActivity(activity) ? 'Upcoming' : 'Past'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View activity:', activity.id)}
                          className="text-navy hover:text-navy-dark"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Edit activity:', activity.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Delete activity:', activity.id)}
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
                    No activities found. Create a new activity or adjust your search criteria.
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
        entityName="Activities"
        requiredFields={['title', 'start_time', 'end_time']}
      />
    </div>
  );
};

export default ActivityManagement;