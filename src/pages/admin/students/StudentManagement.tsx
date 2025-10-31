import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, User } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Student type definition
interface Student {
  id: string;
  parent_id: string;
  name: string;
  grade: number | null;
  created_at: string;
  camp_id: string | null;
}

// Parent type definition
interface Parent {
  id: string;
  email: string;
}

// Camp type definition
interface Camp {
  id: string;
  name: string;
}

const StudentManagement = () => {
  const [students, setStudents] = useState<(Student & { parent_email?: string; camp_name?: string })[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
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
  
  // Fetch students data
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('students')
          .select(`
            *,
            camps(name)
          `);
        
        // Apply camp filter
        if (selectedCamp !== 'all') {
          query = query.eq('camp_id', selectedCamp);
        }
        
        // Apply search if present
        if (searchQuery) {
          query = query.ilike('name', `%${searchQuery}%`);
        }
        
        // Order by name
        query = query.order('name');
        
        const { data: studentsData, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Enhance student data with camp name
        // Since we can't access auth.users, we'll show "Unknown" for parent email
        const enhancedStudents = studentsData.map(student => ({
          ...student,
          parent_email: 'Unknown', // We can't access user emails directly
          camp_name: student.camps?.name || 'None'
        }));
        
        setStudents(enhancedStudents);
      } catch (error) {
        console.error('Error fetching students:', error);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudents();
  }, [selectedCamp, searchQuery]);
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    try {
      // Transform CSV data to match database schema
      const transformedData = data.map(row => {
        // Handle parent_id - this would normally require creating users first
        // For simplicity in this demo, we'll use existing parent IDs
        return {
          name: row.name,
          grade: row.grade ? parseInt(row.grade) : null,
          parent_id: row.parent_id || null, // In a real app, you'd need to validate this exists
          camp_id: row.camp_id || null // In a real app, you'd need to validate this exists
        };
      });
      
      // Insert data into Supabase
      const { data: insertedData, error } = await supabase
        .from('students')
        .insert(transformedData)
        .select();
      
      if (error) throw error;
      
      // Update local state with the newly inserted students
      const newStudents = insertedData.map(student => ({
        ...student,
        parent_email: 'Unknown', // We don't have the parent email
        camp_name: camps.find(c => c.id === student.camp_id)?.name || 'None'
      }));
      
      setStudents(prevStudents => [...prevStudents, ...newStudents]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error uploading students:', error);
      return Promise.reject(error);
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'name,grade,parent_id,camp_id\n';
    const exampleRow = 'John Smith,7,parent-uuid-here,camp-uuid-here\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'students_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Create student')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Student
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
              Search Students
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter student name..."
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
                  Grade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent ID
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
                        <div className="h-10 w-10 bg-gray-200 rounded-full mr-3"></div>
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-8"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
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
              ) : students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <User size={20} className="text-gray-500" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">ID: {student.id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.grade !== null ? `Grade ${student.grade}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{student.parent_id.slice(0, 8)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.camp_id ? (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                          {student.camp_name}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">Not Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View student:', student.id)}
                          className="text-navy hover:text-navy-dark"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Edit student:', student.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Delete student:', student.id)}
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
                    No students found. Add a student or adjust your search criteria.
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
        entityName="Students"
        requiredFields={['name', 'parent_id']}
      />
    </div>
  );
};

export default StudentManagement;