import { useState, useEffect } from 'react';
import { Plus, Download, Upload, Edit, Trash, Search, Filter, Eye, FileText, File, Folder } from 'lucide-react';
import CsvUploadModal from '../../../components/admin/CsvUploadModal';

// Resource type definition - This would be linked to a resources table in Supabase
interface Resource {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_type: string;
  file_size: string;
  category: string;
  camp_id: string | null;
  created_at: string;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

// Sample resource categories
const resourceCategories = [
  'Camp Guide',
  'Orientation',
  'Maps',
  'Facilities',
  'Meal Plans',
  'FAQs',
  'Health & Safety',
  'Activities',
  'Administrative',
  'Other'
];

const ResourceManagement = () => {
  const [resources, setResources] = useState<(Resource & { camp_name?: string })[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamp, setSelectedCamp] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
      
      // Mock data for camp dropdown
      setCamps([
        { id: '11111111-1111-1111-1111-111111111111', name: 'Summer Sports Camp' },
        { id: '22222222-2222-2222-2222-222222222222', name: 'Academic Excellence' },
        { id: '33333333-3333-3333-3333-333333333333', name: 'Arts and Performance' }
      ]);
      
      // Mock data for resources
      const mockResources: (Resource & { camp_name: string })[] = [
        {
          id: '1',
          title: 'Summer Camp Welcome Guide',
          description: 'A comprehensive guide to our summer camp program, facilities, staff, and activities.',
          file_url: 'https://example.com/camp_guide.pdf',
          file_type: 'PDF',
          file_size: '2.4 MB',
          category: 'Camp Guide',
          camp_id: '11111111-1111-1111-1111-111111111111',
          camp_name: 'Summer Sports Camp',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Orientation Materials',
          description: 'Information to help you and your child prepare for the summer camp experience.',
          file_url: 'https://example.com/orientation.pdf',
          file_type: 'PDF',
          file_size: '1.8 MB',
          category: 'Orientation',
          camp_id: '11111111-1111-1111-1111-111111111111',
          camp_name: 'Summer Sports Camp',
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          title: 'Campus Map',
          description: 'Detailed map of the Epsom College Malaysia campus with all facilities marked.',
          file_url: 'https://example.com/campus_map.pdf',
          file_type: 'PDF',
          file_size: '3.2 MB',
          category: 'Maps',
          camp_id: null,
          camp_name: 'All Camps',
          created_at: new Date().toISOString()
        },
        {
          id: '4',
          title: 'Sports Facilities Guide',
          description: 'Information about our sports facilities including swimming pool, tennis courts, and playing fields.',
          file_url: 'https://example.com/sports_facilities.pdf',
          file_type: 'PDF',
          file_size: '1.5 MB',
          category: 'Facilities',
          camp_id: '11111111-1111-1111-1111-111111111111',
          camp_name: 'Summer Sports Camp',
          created_at: new Date().toISOString()
        },
        {
          id: '5',
          title: 'Weekly Meal Plan',
          description: 'Our nutritionally balanced weekly meal plan designed by our nutritionists.',
          file_url: 'https://example.com/meal_plan.pdf',
          file_type: 'PDF',
          file_size: '1.2 MB',
          category: 'Meal Plans',
          camp_id: null,
          camp_name: 'All Camps',
          created_at: new Date().toISOString()
        },
        {
          id: '6',
          title: 'Special Dietary Options',
          description: 'Information about our accommodation for special dietary needs and restrictions.',
          file_url: 'https://example.com/dietary_options.pdf',
          file_type: 'PDF',
          file_size: '0.9 MB',
          category: 'Meal Plans',
          camp_id: null,
          camp_name: 'All Camps',
          created_at: new Date().toISOString()
        },
        {
          id: '7',
          title: 'Frequently Asked Questions',
          description: 'Answers to common questions from parents about the summer camp.',
          file_url: 'https://example.com/faq.pdf',
          file_type: 'PDF',
          file_size: '1.1 MB',
          category: 'FAQs',
          camp_id: null,
          camp_name: 'All Camps',
          created_at: new Date().toISOString()
        }
      ];
      
      // Filter the mock resources based on the selected filters
      let filteredResources = mockResources;
      
      if (selectedCamp !== 'all') {
        filteredResources = filteredResources.filter(
          resource => resource.camp_id === selectedCamp
        );
      }
      
      if (selectedCategory !== 'all') {
        filteredResources = filteredResources.filter(
          resource => resource.category === selectedCategory
        );
      }
      
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        filteredResources = filteredResources.filter(
          resource => 
            resource.title.toLowerCase().includes(search) || 
            (resource.description && resource.description.toLowerCase().includes(search))
        );
      }
      
      setResources(filteredResources);
    }, 1000);
  }, [selectedCamp, selectedCategory, searchQuery]);
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get file icon based on file type
  const getFileIcon = (fileType: string) => {
    switch(fileType.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-5 w-5 text-red-600" />;
      case 'doc':
      case 'docx':
        return <FileText className="h-5 w-5 text-blue-600" />;
      case 'xls':
      case 'xlsx':
        return <FileText className="h-5 w-5 text-green-600" />;
      case 'ppt':
      case 'pptx':
        return <FileText className="h-5 w-5 text-orange-600" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <File className="h-5 w-5 text-purple-600" />;
      default:
        return <File className="h-5 w-5 text-gray-600" />;
    }
  };
  
  // Handle CSV upload
  const handleCsvUpload = async (data: any[]) => {
    // This would normally connect to Supabase to upload resource data
    // For this demo, we'll just add to the local state
    
    try {
      // Transform CSV data to match resources schema
      const newResources = data.map((row, index) => ({
        id: `new-${Date.now()}-${index}`,
        title: row.title,
        description: row.description || null,
        file_url: row.file_url,
        file_type: row.file_type,
        file_size: row.file_size || '1 MB',
        category: row.category,
        camp_id: row.camp_id || null,
        camp_name: row.camp_id ? camps.find(c => c.id === row.camp_id)?.name || 'Unknown Camp' : 'All Camps',
        created_at: new Date().toISOString()
      }));
      
      // Update local state with the new resources
      setResources(prevResources => [...newResources, ...prevResources]);
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error processing CSV upload:', error);
      return Promise.reject('Failed to process CSV upload');
    }
  };
  
  // Download CSV template
  const downloadCsvTemplate = () => {
    const headers = 'title,description,file_url,file_type,file_size,category,camp_id\n';
    const exampleRow = 'Summer Camp Guide,Complete guide for parents,https://example.com/guide.pdf,PDF,1.2 MB,Camp Guide,11111111-1111-1111-1111-111111111111\n';
    
    const csvContent = headers + exampleRow;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'resources_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Resource Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Add resource')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Add Resource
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
              Search Resources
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
            <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Folder size={16} className="inline mr-1" />
              Filter by Category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
            >
              <option value="all">All Categories</option>
              {resourceCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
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
                  Resource
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  File
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Camp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Uploaded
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
                      <div className="h-4 bg-gray-200 rounded w-40"></div>
                      <div className="h-3 bg-gray-200 rounded w-24 mt-1"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-24"></div>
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
              ) : resources.length > 0 ? (
                resources.map((resource) => (
                  <tr key={resource.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{resource.title}</div>
                      {resource.description && (
                        <div className="text-sm text-gray-500 truncate max-w-xs">{resource.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <Folder size={12} className="mr-1" />
                        {resource.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500">
                        {getFileIcon(resource.file_type)}
                        <span className="ml-1">{resource.file_type}</span>
                        <span className="ml-2 text-xs text-gray-400">({resource.file_size})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {resource.camp_id ? (
                        <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                          {resource.camp_name}
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                          All Camps
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(resource.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => console.log('View resource:', resource.id)}
                          className="text-navy hover:text-navy-dark"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Edit resource:', resource.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => console.log('Delete resource:', resource.id)}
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
                    No resources found. Add a resource or adjust your search criteria.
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
        entityName="Resources"
        requiredFields={['title', 'file_url', 'file_type', 'category']}
      />
    </div>
  );
};

export default ResourceManagement;