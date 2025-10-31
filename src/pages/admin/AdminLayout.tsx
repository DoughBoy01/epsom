import { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  Home,
  Tent,
  Calendar,
  Users,
  Image,
  Activity,
  Heart,
  FileText,
  Bell,
  Settings,
  LogOut,
  CircleUser,
  Shield,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';
import { useAdminStore } from '../../stores/adminStore';
import LanguageSwitcher from '../../components/common/LanguageSwitcher';
import LoadingScreen from '../../components/common/LoadingScreen';

const AdminLayout = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { session, signOut } = useAuthStore();
  const { isAdmin, checkAdminStatus, loading } = useAdminStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState('');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [hasNewNotifications, setHasNewNotifications] = useState(true);

  useEffect(() => {
    // Check if the user is an admin
    checkAdminStatus();
  }, [checkAdminStatus]);

  useEffect(() => {
    const getPageTitle = () => {
      const path = location.pathname;
      if (path === '/admin') return 'Dashboard';
      if (path === '/admin/camps') return 'Camp Management';
      if (path === '/admin/events') return 'Event Management';
      if (path === '/admin/students') return 'Student Registration';
      if (path === '/admin/media') return 'Media Management';
      if (path === '/admin/activities') return 'Activity Planning';
      if (path === '/admin/wellness') return 'Wellness Monitoring';
      if (path === '/admin/resources') return 'Resource Management';
      if (path === '/admin/alerts') return 'Emergency Alerts';
      if (path === '/admin/settings') return 'Settings';
      if (path === '/admin/users') return 'User Management';
      return 'Admin Portal';
    };

    setPageTitle(getPageTitle());
    setIsSidebarOpen(false);
  }, [location]);

  // Redirect to login if not authenticated
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <LoadingScreen />;
  }

  // Redirect to parent portal if not an admin
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const toggleSection = (section: string) => {
    if (expandedSection === section) {
      setExpandedSection(null);
    } else {
      setExpandedSection(section);
    }
  };

  // Navigation sections with subsections
  const navSections = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: <Home size={20} />,
      path: '/admin',
      subsections: []
    },
    {
      id: 'camps',
      title: 'Camps & Events',
      icon: <Tent size={20} />,
      subsections: [
        { id: 'camps', title: 'Camp Management', path: '/admin/camps' },
        { id: 'events', title: 'Event Management', path: '/admin/events' },
      ]
    },
    {
      id: 'students',
      title: 'Students',
      icon: <Users size={20} />,
      subsections: [
        { id: 'students', title: 'Student Registration', path: '/admin/students' },
        { id: 'wellness', title: 'Wellness Monitoring', path: '/admin/wellness' },
      ]
    },
    {
      id: 'content',
      title: 'Content',
      icon: <FileText size={20} />,
      subsections: [
        { id: 'media', title: 'Media Management', path: '/admin/media' },
        { id: 'activities', title: 'Activity Planning', path: '/admin/activities' },
        { id: 'resources', title: 'Resource Management', path: '/admin/resources' },
      ]
    },
    {
      id: 'alerts',
      title: 'Alerts & Notifications',
      icon: <Bell size={20} />,
      subsections: [
        { id: 'alerts', title: 'Emergency Alerts', path: '/admin/alerts' },
      ]
    },
    {
      id: 'users',
      title: 'Users',
      icon: <Users size={20} />,
      subsections: [
        { id: 'users', title: 'User Management', path: '/admin/users' },
      ]
    },
    {
      id: 'settings',
      title: 'System',
      icon: <Settings size={20} />,
      subsections: [
        { id: 'settings', title: 'Settings', path: '/admin/settings' },
      ]
    }
  ];

  // Check if a section or subsection is active
  const isActive = (path: string) => location.pathname === path;
  const isSectionActive = (section: typeof navSections[0]) => {
    if (section.path && isActive(section.path)) return true;
    return section.subsections.some(subsection => isActive(subsection.path));
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar overlay for mobile */}
      <div
        className={`fixed inset-0 bg-gray-900 bg-opacity-50 z-40 md:hidden transition-opacity duration-200 ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={`bg-navy fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:z-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between h-16 px-4 border-b border-navy-light">
            <div className="flex items-center">
              <Shield className="h-6 w-6 text-white mr-2" />
              <span className="text-xl font-bold text-white">Admin Portal</span>
            </div>
            <button className="md:hidden text-white" onClick={() => setIsSidebarOpen(false)}>
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navSections.map((section) => (
              <div key={section.id} className="mb-2">
                {section.path ? (
                  <button
                    onClick={() => navigate(section.path)}
                    className={`w-full flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive(section.path)
                        ? 'bg-navy-light text-white'
                        : 'text-gray-300 hover:bg-navy-light hover:text-white'
                    }`}
                  >
                    <span className="mr-3">{section.icon}</span>
                    <span>{section.title}</span>
                  </button>
                ) : (
                  <div>
                    <button
                      onClick={() => toggleSection(section.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isSectionActive(section) || expandedSection === section.id
                          ? 'bg-navy-light text-white'
                          : 'text-gray-300 hover:bg-navy-light hover:text-white'
                      }`}
                    >
                      <div className="flex items-center">
                        <span className="mr-3">{section.icon}</span>
                        <span>{section.title}</span>
                      </div>
                      {expandedSection === section.id ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </button>
                    
                    {/* Subsections */}
                    {(expandedSection === section.id || isSectionActive(section)) && section.subsections.length > 0 && (
                      <div className="ml-8 mt-1 space-y-1">
                        {section.subsections.map((subsection) => (
                          <button
                            key={subsection.id}
                            onClick={() => navigate(subsection.path)}
                            className={`w-full flex items-center px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                              isActive(subsection.path)
                                ? 'bg-navy-light/50 text-white'
                                : 'text-gray-300 hover:bg-navy-light/50 hover:text-white'
                            }`}
                          >
                            <span>{subsection.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="px-3 py-4 border-t border-navy-light">
            <div className="flex items-center mb-3 px-3 py-2 text-sm text-white">
              <CircleUser size={20} className="mr-2" />
              <div>
                <p className="font-medium">Admin User</p>
                <p className="text-xs opacity-75">{session?.user?.email}</p>
              </div>
            </div>

            <button
              onClick={() => {
                navigate('/');
              }}
              className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-navy-light hover:text-white transition-colors"
            >
              <Home size={20} className="mr-3" />
              <span>Parent Portal</span>
            </button>

            <button
              onClick={signOut}
              className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-navy-light hover:text-white transition-colors mt-2"
            >
              <LogOut size={20} className="mr-3" />
              <span>{t('common.logout')}</span>
            </button>
          </div>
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
              
              <button 
                className="p-1 relative text-gray-700 rounded-md hover:bg-gray-100"
                onClick={() => setHasNewNotifications(false)}
              >
                <Bell size={20} />
                {hasNewNotifications && (
                  <span className="absolute top-0 right-0 w-2 h-2 bg-burgundy rounded-full"></span>
                )}
              </button>
              
              <div className="relative group">
                <button className="p-1 text-gray-700 rounded-full hover:bg-gray-100">
                  <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white">
                    A
                  </div>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 hidden group-hover:block">
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your Profile</a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Settings</a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Help</a>
                  <div className="border-t border-gray-100"></div>
                  <button 
                    onClick={signOut}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;