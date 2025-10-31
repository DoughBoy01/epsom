import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Bell, User, Lock, HelpCircle, Info } from 'lucide-react';

import LanguageSwitcher from '../../components/common/LanguageSwitcher';
import { useAuthStore } from '../../stores/authStore';

const Settings = () => {
  const { t } = useTranslation();
  const { signOut } = useAuthStore();
  const [activeSection, setActiveSection] = useState<string>('language');
  
  // Mock notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    activities: true,
    messages: true,
    events: true,
    emergencies: true,
    wellness: true,
  });
  
  const handleNotificationToggle = (setting: keyof typeof notificationSettings) => {
    setNotificationSettings(prev => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };
  
  const settingsSections = [
    { id: 'language', name: t('settings.language'), icon: <Globe size={20} /> },
    { id: 'notifications', name: t('settings.notifications'), icon: <Bell size={20} /> },
    { id: 'account', name: t('settings.account'), icon: <User size={20} /> },
    { id: 'privacy', name: t('settings.privacy'), icon: <Lock size={20} /> },
    { id: 'help', name: t('settings.help'), icon: <HelpCircle size={20} /> },
    { id: 'about', name: t('settings.about'), icon: <Info size={20} /> },
  ];
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('settings.title')}</h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="md:flex">
          {/* Sidebar */}
          <div className="bg-gray-50 p-4 md:w-64 border-b md:border-b-0 md:border-r border-gray-200 flex md:flex-col overflow-x-auto md:overflow-visible no-scrollbar">
            {settingsSections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap mb-1 mr-2 md:mr-0 ${
                  activeSection === section.id
                    ? 'bg-navy text-white'
                    : 'text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="mr-3">{section.icon}</span>
                {section.name}
              </button>
            ))}
          </div>
          
          {/* Content */}
          <div className="flex-1 p-6">
            {activeSection === 'language' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.language')}</h2>
                <p className="text-gray-600 mb-6">Choose your preferred language for the parent portal.</p>
                
                <div className="max-w-md">
                  <LanguageSwitcher />
                </div>
              </div>
            )}
            
            {activeSection === 'notifications' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.notifications')}</h2>
                <p className="text-gray-600 mb-6">Manage your notification preferences.</p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Activity Updates</h3>
                      <p className="text-sm text-gray-500">Receive notifications when new activities are posted</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.activities}
                        onChange={() => handleNotificationToggle('activities')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-navy rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Messages</h3>
                      <p className="text-sm text-gray-500">Receive notifications for new messages</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.messages}
                        onChange={() => handleNotificationToggle('messages')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-navy rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Events</h3>
                      <p className="text-sm text-gray-500">Receive notifications for upcoming events</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.events}
                        onChange={() => handleNotificationToggle('events')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-navy rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Emergencies</h3>
                      <p className="text-sm text-gray-500">Receive notifications for emergency updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emergencies}
                        onChange={() => handleNotificationToggle('emergencies')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-navy rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Wellness Reports</h3>
                      <p className="text-sm text-gray-500">Receive notifications for new wellness reports</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.wellness}
                        onChange={() => handleNotificationToggle('wellness')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-navy rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}
            
            {activeSection === 'account' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.account')}</h2>
                <p className="text-gray-600 mb-6">Manage your account settings.</p>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-2">Account Information</h3>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="font-medium">parent@example.com</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Name</p>
                          <p className="font-medium">Parent Name</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Phone</p>
                          <p className="font-medium">+60 12-345-6789</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Change Password</h3>
                    <button className="btn btn-outline">
                      Change Password
                    </button>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Sign Out</h3>
                    <button 
                      onClick={signOut}
                      className="btn btn-outline text-error hover:bg-error hover:text-white hover:border-error"
                    >
                      Sign Out of All Devices
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {activeSection === 'privacy' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.privacy')}</h2>
                <p className="text-gray-600 mb-6">Manage your privacy settings.</p>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Privacy Policy</h3>
                    <p className="text-gray-600">View our privacy policy to understand how we collect, use, and protect your data.</p>
                    <a href="#" className="text-navy hover:underline mt-2 inline-block">
                      View Privacy Policy
                    </a>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Data Usage</h3>
                    <p className="text-gray-600">Manage how your data is used within the parent portal.</p>
                    <div className="mt-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="w-4 h-4 text-navy focus:ring-navy rounded border-gray-300" checked />
                        <span className="ml-2 text-gray-700">Allow usage data collection for improving services</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeSection === 'help' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.help')}</h2>
                <p className="text-gray-600 mb-6">Get help and support for using the parent portal.</p>
                
                <div className="space-y-4">
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h3 className="font-medium mb-2">Contact Support</h3>
                    <p className="text-gray-600 mb-2">If you need assistance, please contact our support team.</p>
                    <p className="font-medium">Email: support@epsomcollege.edu.my</p>
                    <p className="font-medium">Phone: +60 12-345-6789</p>
                  </div>
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h3 className="font-medium mb-2">FAQs</h3>
                    <p className="text-gray-600 mb-2">Browse our frequently asked questions for quick answers.</p>
                    <a href="#" className="text-navy hover:underline">
                      View FAQs
                    </a>
                  </div>
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <h3 className="font-medium mb-2">User Guide</h3>
                    <p className="text-gray-600 mb-2">Download our comprehensive user guide for the parent portal.</p>
                    <a href="#" className="text-navy hover:underline">
                      Download User Guide (PDF)
                    </a>
                  </div>
                </div>
              </div>
            )}
            
            {activeSection === 'about' && (
              <div>
                <h2 className="text-xl font-medium text-gray-900 mb-4">{t('settings.about')}</h2>
                <p className="text-gray-600 mb-6">Information about the parent portal.</p>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Epsom College Malaysia</h3>
                    <p className="text-gray-600">Epsom College in Malaysia is a prestigious British independent school that offers a world-class education in a stunning campus setting. The Summer Camp program provides a unique opportunity for students to develop new skills, make friends, and create lasting memories.</p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Parent Portal</h3>
                    <p className="text-gray-600">Version 1.0.0</p>
                    <p className="text-gray-600">Last Updated: June 2025</p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Terms of Service</h3>
                    <a href="#" className="text-navy hover:underline">
                      View Terms of Service
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;