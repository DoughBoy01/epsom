import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Map, Utensils, FileText, Download, ExternalLink } from 'lucide-react';

const Resources = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Mock resources data
  const resources = [
    {
      id: '1',
      title: 'Summer Camp Welcome Guide',
      description: 'A comprehensive guide to our summer camp program, facilities, staff, and activities.',
      category: 'guide',
      icon: <BookOpen size={24} />,
      fileType: 'PDF',
      fileSize: '2.4 MB',
    },
    {
      id: '2',
      title: 'Orientation Materials',
      description: 'Information to help you and your child prepare for the summer camp experience.',
      category: 'guide',
      icon: <BookOpen size={24} />,
      fileType: 'PDF',
      fileSize: '1.8 MB',
    },
    {
      id: '3',
      title: 'Campus Map',
      description: 'Detailed map of the Epsom College Malaysia campus with all facilities marked.',
      category: 'map',
      icon: <Map size={24} />,
      fileType: 'PDF',
      fileSize: '3.2 MB',
    },
    {
      id: '4',
      title: 'Sports Facilities Guide',
      description: 'Information about our sports facilities including swimming pool, tennis courts, and playing fields.',
      category: 'facilities',
      icon: <FileText size={24} />,
      fileType: 'PDF',
      fileSize: '1.5 MB',
    },
    {
      id: '5',
      title: 'Weekly Meal Plan',
      description: 'Our nutritionally balanced weekly meal plan designed by our nutritionists.',
      category: 'meals',
      icon: <Utensils size={24} />,
      fileType: 'PDF',
      fileSize: '1.2 MB',
    },
    {
      id: '6',
      title: 'Special Dietary Options',
      description: 'Information about our accommodation for special dietary needs and restrictions.',
      category: 'meals',
      icon: <Utensils size={24} />,
      fileType: 'PDF',
      fileSize: '0.9 MB',
    },
    {
      id: '7',
      title: 'Frequently Asked Questions',
      description: 'Answers to common questions from parents about the summer camp.',
      category: 'faq',
      icon: <FileText size={24} />,
      fileType: 'PDF',
      fileSize: '1.1 MB',
    },
  ];
  
  // Filter resources based on active category
  const filteredResources = activeCategory === 'all'
    ? resources
    : resources.filter(resource => resource.category === activeCategory);
  
  // Resource categories
  const categories = [
    { id: 'all', name: 'All Resources' },
    { id: 'guide', name: 'Camp Guide' },
    { id: 'map', name: 'Maps' },
    { id: 'facilities', name: 'Facilities' },
    { id: 'meals', name: 'Meal Plans' },
    { id: 'faq', name: 'FAQs' },
  ];
  
  const handleDownload = (resourceId: string) => {
    // In a real app, this would trigger a download
    console.log(`Downloading resource ${resourceId}`);
  };
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('resources.title')}</h1>
      
      {/* Categories filter */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6 overflow-x-auto">
        <div className="flex space-x-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap ${
                activeCategory === category.id
                  ? 'bg-navy text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>
      
      {/* Resources list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredResources.map(resource => (
          <div
            key={resource.id}
            className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="p-5">
              <div className="flex items-start">
                <div className="flex-shrink-0 p-2 bg-navy/10 rounded-lg mr-4">
                  {resource.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1">{resource.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{resource.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                      <span className="bg-gray-100 px-2 py-1 rounded mr-2">{resource.fileType}</span>
                      <span>{resource.fileSize}</span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDownload(resource.id)}
                        className="flex items-center text-navy hover:text-navy-light text-sm font-medium"
                      >
                        <Download size={16} className="mr-1" />
                        {t('resources.download')}
                      </button>
                      <button
                        className="flex items-center text-gray-600 hover:text-gray-800 text-sm font-medium"
                      >
                        <ExternalLink size={16} className="mr-1" />
                        {t('resources.view')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Resources;