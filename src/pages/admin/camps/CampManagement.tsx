import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Archive, Edit, Trash, Search, Filter, Eye, CheckCircle } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';
import CampFormModal from './CampFormModal';

// Camp type definition
interface Camp {
  id: string;
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  location: string | null;
  capacity: number | null;
  created_at: string;
  archived: boolean;
}

const CampManagement = () => {
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'completed' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [selectedCamp, setSelectedCamp] = useState<Camp | null>(null);
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Fetch camps data
  useEffect(() => {
    const fetchCamps = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('camps')
          .select('*');
        
        // Apply filters based on selection
        if (filter === 'active') {
          const today = new Date().toISOString();
          query = query
            .lte('start_date', today)
            .gte('end_date', today)
            .eq('archived', false);
        } else if (filter === 'upcoming') {
          const today = new Date().toISOString();
          query = query
            .gt('start_date', today)
            .eq('archived', false);
        } else if (filter === 'completed') {
          const today = new Date().toISOString();
          query = query
            .lt('end_date', today)
            .eq('archived', false);
        } else if (filter === 'archived') {
          query = query.eq('archived', true);
        }
        
        // Apply search if present
        if (searchQuery) {
          query = query.ilike('name', `%${searchQuery}%`);
        }
        
        // Order by start date and name
        query = query.order('start_date', { ascending: false }).order('name');
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Add location and capacity fields if they don't exist in the data
        const enhancedData = data.map(camp => ({
          ...camp,
          location: camp.location || null,
          capacity: camp.capacity || null,
          archived: camp.archived || false
        }));
        
        setCamps(enhancedData);
      } catch (error) {
        console.error('Error fetching camps:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCamps();
  }, [filter, searchQuery]);
  
  // Format date 
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Handle camp status
  const getCampStatus = (camp: Camp) => {
    if (camp.archived) {
      return { status: 'Archived', className: 'bg-gray-200 text-gray-800' };
    }
    
    const today = new Date();
    const startDate = camp.start_date ? new Date(camp.start_date) : null;
    const endDate = camp.end_date ? new Date(camp.end_date) : null;
    
    if (!startDate || !endDate) {
      return { status: 'Draft', className: 'bg-yellow-100 text-yellow-800' };
    }
    
    if (today < startDate) {
      return { status: 'Upcoming', className: 'bg-blue-100 text-blue-800' };
    } else if (today > endDate) {
      return { status: 'Completed', className: 'bg-gray-100 text-gray-800' };
    } else {
      return { status: 'Active', className: 'bg-green-100 text-green-800' };
    }
  };
  
  // Open form modal for creating new camp
  const handleCreateCamp = () => {
    setSelectedCamp(null);
    setIsEditing(false);
    setIsFormModalOpen(true);
  };
  
  // Open form modal for editing camp
  const handleEditCamp = (camp: Camp) => {
    setSelectedCamp(camp);
    setIsEditing(true);
    setIsFormModalOpen(true);
  };
  
  // Handle camp archive/unarchive
  const handleArchiveCamp = async (camp: Camp) => {
    try {
      const { error } = await supabase
        .from('camps')
        .update({ archived: !camp.archived })
        .eq('id', camp.id);
      
      if (error) throw error;
      
      // Update local state
      setCamps(camps.map(c => 
        c.id === camp.id ? { ...c, archived: !camp.archived } : c
      ));
    } catch (error) {
      console.error('Error archiving/unarchiving camp:', error);
    }
  };
  
  // Handle camp deletion
  const handleDeleteCamp = async (campId: string) => {
    if (!confirm('Are you sure you want to delete this camp? This action cannot be undone.')) {
      return;
    }
    
    try {
      const { error } = await supabase
        .from('camps')
        .delete()
        .eq('id', campId);
      
      if (error) throw error;
      
      // Update local state
      setCamps(camps.filter(camp => camp.id !== campId));
    } catch (error) {
      console.error('Error deleting camp:', error);
    }
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Transform CSV data to match database schema
      const transformedData = data.map(row => ({
        name: row.name,
        description: row.description || null,
        start_date: row.start_date || null,
        end_date: row.end_date || null,
        location: row.location || null,
        capacity: row.capacity ? parseInt(row.capacity) : null,
        archived: row.archived === 'true' || row.archived === 'TRUE' || row.archived === '1'
      }));
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('camps')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state
      setCamps(prevCamps => [...prevCamps, ...insertedData]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading camps:', error);
      return Promise.reject(error);
    }
  };
  
  // Filter camps based on status
  const filterCamps = (status: 'all' | 'active' | 'upcoming' | 'completed' | 'archived') => {
    setFilter(status);
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'name,description,start_date,end_date,location,capacity,archived\n';
    const exampleRow = 'Summer Sports Camp 2025,Sports and outdoor activities focused camp,2025-07-01,2025-07-31,Main Campus,50,false\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'camps_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Camp Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={handleCreateCamp}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Camp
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
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search camps..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm"
            />
          </div>
          
          <div>
            <div className="relative inline-block text-left">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Filter size={16} className="inline mr-1" />
                Status
              </label>
              <select
                value={filter}
                onChange={(e) => filterCamps(e.target.value as any)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
              >
                <option value="all">All Camps</option>
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          
          <button
            onClick={downloadCsvTemplate}
            className="flex items-center text-burgundy hover:text-burgundy-dark"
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
                  Camp Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Capacity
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
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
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
              ) : camps.length > 0 ? (
                camps.map((camp) => {
                  const { status, className } = getCampStatus(camp);
                  return (
                    <tr key={camp.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {camp.name}
                            </div>
                            {camp.description && (
                              <div className="text-sm text-gray-500 truncate max-w-xs">
                                {camp.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {camp.location || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(camp.start_date)} - {formatDate(camp.end_date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {camp.capacity || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${className}`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => console.log('View camp:', camp.id)}
                            className="text-navy hover:text-navy-dark"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleEditCamp(camp)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleArchiveCamp(camp)}
                            className={`${
                              camp.archived
                                ? 'text-green-600 hover:text-green-900'
                                : 'text-yellow-600 hover:text-yellow-900'
                            }`}
                            title={camp.archived ? 'Unarchive' : 'Archive'}
                          >
                            {camp.archived ? <CheckCircle size={18} /> : <Archive size={18} />}
                          </button>
                          <button
                            onClick={() => handleDeleteCamp(camp.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No camps found. Create a new camp or adjust your search criteria.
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
        entityName="Camps"
        requiredFields={['name']}
      />
      
      {/* Camp Form Modal */}
      {isFormModalOpen && (
        <CampFormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          camp={selectedCamp}
          isEditing={isEditing}
          onCampSaved={(camp) => {
            if (isEditing) {
              setCamps(camps.map(c => c.id === camp.id ? camp : c));
            } else {
              setCamps([...camps, camp]);
            }
          }}
        />
      )}
    </div>
  );
};

export default CampManagement;