import { useState } from 'react';
import { Filter, X, Image, Video, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface GalleryFilterProps {
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
}

const GalleryFilter = ({ activeFilter, setActiveFilter }: GalleryFilterProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  
  const toggleFilter = () => {
    setIsOpen(!isOpen);
  };
  
  const handleFilterSelect = (filter: string | null) => {
    setActiveFilter(filter);
    setIsOpen(false);
  };
  
  return (
    <div className="relative">
      <button
        onClick={toggleFilter}
        className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-300 ${
          activeFilter 
            ? 'bg-navy text-white border-navy shadow-md transform hover:scale-105' 
            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
        }`}
      >
        <Filter size={16} className="mr-2" />
        <span>{t('gallery.filter', 'Filter')}</span>
        {activeFilter && (
          <span className="ml-2 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
            <X size={12} />
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-1 w-56 rounded-lg shadow-lg bg-white z-10 animate-fade-in overflow-hidden border border-gray-100">
          <div className="py-1 rounded-md bg-white shadow-xs">
            <button
              className={`${
                activeFilter === null ? 'bg-gray-100 text-navy font-bold' : 'text-gray-700'
              } flex w-full px-4 py-3 text-sm leading-5 text-left hover:bg-gray-100 focus:outline-none`}
              onClick={() => handleFilterSelect(null)}
            >
              <RotateCcw size={16} className="mr-2 text-gray-500" />
              {t('gallery.all', 'All Media')}
            </button>
            <button
              className={`${
                activeFilter === 'image' ? 'bg-gray-100 text-navy font-bold' : 'text-gray-700'
              } flex items-center w-full px-4 py-3 text-sm leading-5 text-left hover:bg-gray-100 focus:outline-none`}
              onClick={() => handleFilterSelect('image')}
            >
              <Image size={16} className="mr-2 text-navy" />
              {t('gallery.images', 'Images')}
            </button>
            <button
              className={`${
                activeFilter === 'video' ? 'bg-gray-100 text-navy font-bold' : 'text-gray-700'
              } flex items-center w-full px-4 py-3 text-sm leading-5 text-left hover:bg-gray-100 focus:outline-none`}
              onClick={() => handleFilterSelect('video')}
            >
              <Video size={16} className="mr-2 text-burgundy" />
              {t('gallery.videos', 'Videos')}
            </button>
            <button
              className={`${
                activeFilter === '360' ? 'bg-gray-100 text-navy font-bold' : 'text-gray-700'
              } flex items-center w-full px-4 py-3 text-sm leading-5 text-left hover:bg-gray-100 focus:outline-none`}
              onClick={() => handleFilterSelect('360')}
            >
              <span className="mr-2 flex items-center justify-center w-5 h-5 bg-burgundy rounded-full text-[10px] text-white font-bold">
                360
              </span>
              {t('gallery.views360', '360° Views')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryFilter;