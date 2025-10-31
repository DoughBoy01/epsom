import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, Heart, User, Calendar } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Wellness report type definition
interface WellnessReport {
  id: string;
  student_id: string;
  date: string;
  mood: string;
  participation_level: string;
  notes: string | null;
  created_at: string;
}

// Student type for dropdown selection
interface Student {
  id: string;
  name: string;
  camp_id: string | null;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

const WellnessManagement = () => {
  const [wellnessReports, setWellnessReports] = useState<(WellnessReport & { student_name?: string; camp_name?: string })[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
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
  
  // Fetch students for reference
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        let query = supabase
          .from('students')
          .select('id, name, camp_id');
        
        if (selectedCamp !== 'all') {
          query = query.eq('camp_id', selectedCamp);
        }
        
        const { data, error } = await query.order('name');
        
        if (error) throw error;
        setStudents(data || []);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    };
    
    fetchStudents();
  }, [selectedCamp]);
  
  // Fetch wellness reports
  useEffect(() => {
    const fetchWellnessReports = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('wellness_reports')
          .select(`
            *,
            students(id, name, camp_id, camps(id, name))
          `);
        
        // Apply filter based on selected students from a specific camp
        if (selectedCamp !== 'all') {
          query = query.in('student_id', students.map(s => s.id));
        }
        
        // Apply date filter if selected
        if (selectedDate) {
          // Create range for the entire day selected
          const start = new Date(selectedDate);
          start.setHours(0, 0, 0, 0);
          
          const end = new Date(selectedDate);
          end.setHours(23, 59, 59, 999);
          
          query = query
            .gte('date', start.toISOString())
            .lte('date', end.toISOString());
        }
        
        // Apply search if present (search by student name or notes)
        if (searchQuery) {
          query = query.textSearch('notes', searchQuery);
          // Note: Searching by student name would be more complex and would require a join or custom function
        }
        
        // Order by date, newest first
        query = query.order('date', { ascending: false });
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Enhance wellness reports with student name and camp name
        const enhancedReports = data.map(report => ({
          ...report,
          student_name: report.students?.name || 'Unknown Student',
          camp_name: report.students?.camps?.name || 'Unknown Camp'
        }));
        
        setWellnessReports(enhancedReports);
      } catch (error) {
        console.error('Error fetching wellness reports:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWellnessReports();
  }, [selectedCamp, selectedDate, searchQuery, students]);
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get mood emoji
  const getMoodEmoji = (mood: string) => {
    switch (mood.toLowerCase()) {
      case 'happy':
        return '😊';
      case 'sad':
        return '😔';
      case 'ok':
        return '😐';
      case 'excited':
        return '😃';
      case 'anxious':
        return '😰';
      default:
        return '😐';
    }
  };
  
  // Convert text to proper case
  const toProperCase = (text: string) => {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Transform CSV data to match database schema
      const transformedData = data.map(row => ({
        student_id: row.student_id,
        date: row.date,
        mood: row.mood,
        participation_level: row.participation_level,
        notes: row.notes || null
      }));
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('wellness_reports')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state - would need to fetch student data again
      // Just refresh the page for simplicity in this demo
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading wellness reports:', error);
      return Promise.reject(error);
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'student_id,date,mood,participation_level,notes\n';
    const exampleRow = 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx,2025-07-15T10:00:00Z,happy,excellent,Student was engaged and enthusiastic throughout all activities\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'wellness_reports_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Wellness Monitoring</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Add wellness report')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Report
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
              Search Notes
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wellness notes..."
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
            <label htmlFor="date-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar size={16} className="inline mr-1" />
              Filter by Date
            </label>
            <input
              id="date-filter"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm"
            />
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
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mood
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Participation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notes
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
                        <div className="h-8 w-8 bg-gray-200 rounded-full mr-3"></div>
                        <div>
                          <div className="h-4 bg-gray-200 rounded w-24"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 mt-1"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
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
              ) : wellnessReports.length > 0 ? (
                wellnessReports.map((report) => (
                  <tr key={report.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <User size={16} className="text-gray-500" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{report.student_name}</div>
                          <div className="text-xs text-gray-500">{report.camp_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(report.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <span className="mr-1">{getMoodEmoji(report.mood)}</span>
                        {toProperCase(report.mood)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {toProperCase(report.participation_level)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <p className="line-clamp-2">
                        {report.notes || 'No additional notes.'}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View report:', report.id)}
                          className="text-navy hover:text-navy-dark"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Edit report:', report.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Delete report:', report.id)}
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
                    No wellness reports found. Create a new report or adjust your search criteria.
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
        entityName="Wellness Reports"
        requiredFields={['student_id', 'date', 'mood', 'participation_level']}
      />
    </div>
  );
};

export default WellnessManagement;