import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Home, 
  Calendar, 
  Camera, 
  MessageCircle, 
  User, 
  FileText, 
  Settings, 
  LogOut,
  Image,
  HelpCircle
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const Sidebar = () => {
  const { t } = useTranslation();
  const { signOut } = useAuthStore();

  const navItems = [
    { to: '/', icon: <Home size={20} />, label: t('dashboard.title') },
    { to: '/activities', icon: <Camera size={20} />, label: t('activities.title') },
    { to: '/gallery', icon: <Image size={20} />, label: t('gallery.title', 'Gallery') }, // Added Gallery nav item
    { to: '/calendar', icon: <Calendar size={20} />, label: t('calendar.title') },
    { to: '/messaging', icon: <MessageCircle size={20} />, label: t('messaging.title') },
    { to: '/student', icon: <User size={20} />, label: t('student.title') },
    { to: '/resources', icon: <FileText size={20} />, label: t('resources.title') },
    { to: '/ask', icon: <HelpCircle size={20} />, label: t('ask.title', 'Ask Us') }, // Added Ask Us navigation item
    { to: '/settings', icon: <Settings size={20} />, label: t('settings.title') },
  ];

  return (
    <div className="flex flex-col justify-between h-full py-4">
      <nav className="px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 
              `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-navy-light text-white' 
                  : 'text-gray-300 hover:bg-navy-light hover:text-white'
              }`
            }
          >
            <span className="mr-3">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 mt-auto">
        <button
          onClick={signOut}
          className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-300 hover:bg-navy-light hover:text-white transition-colors"
        >
          <LogOut size={20} className="mr-3" />
          <span>{t('common.logout')}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;