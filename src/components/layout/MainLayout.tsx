import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, Menu, X } from 'lucide-react';

import Sidebar from './Sidebar';
import LanguageSwitcher from '../common/LanguageSwitcher';

const MainLayout = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState('');

  useEffect(() => {
    const getPageTitle = () => {
      const path = location.pathname;
      if (path === '/') return t('dashboard.title');
      if (path === '/activities') return t('activities.title');
      if (path === '/calendar') return t('calendar.title');
      if (path === '/messaging') return t('messaging.title');
      if (path === '/student') return t('student.title');
      if (path === '/resources') return t('resources.title');
      if (path === '/settings') return t('settings.title');
      return '';
    };

    setPageTitle(getPageTitle());
    setIsSidebarOpen(false);
  }, [location, t]);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar for mobile (overlay) */}
      <div 
        className={`fixed inset-0 bg-gray-900 bg-opacity-50 z-40 md:hidden transition-opacity duration-200 ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />
      
      <aside 
        className={`bg-navy fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:z-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between h-16 px-4 border-b border-navy-light">
            <div className="flex items-center">
              <span className="text-xl font-bold text-white">Epsom College</span>
            </div>
            <button 
              className="md:hidden text-white"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>
          <Sidebar />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="bg-white shadow-sm z-30 transition-all duration-300">
          <div className="flex items-center justify-between h-16 px-4">
            <div className="flex items-center">
              <button 
                className="p-1 mr-3 text-gray-700 rounded-md md:hidden hover:bg-gray-100"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <h1 className="text-lg font-semibold text-gray-800">{pageTitle}</h1>
            </div>
            <div className="flex items-center space-x-3">
              <LanguageSwitcher />
              <button className="p-1 relative text-gray-700 rounded-md hover:bg-gray-100">
                <Bell size={20} />
                <span className="absolute top-0 right-0 w-2 h-2 bg-burgundy rounded-full"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;