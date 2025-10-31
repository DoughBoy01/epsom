import { useState } from 'react';
import { Save, RefreshCw, Users, ShieldCheck, Database, Globe, Bell } from 'lucide-react';

const AdminSettings = () => {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    // System settings
    systemMode: 'production',
    debugLoggingEnabled: false,
    maintenanceMode: false,
    
    // Security settings
    mfaRequired: true,
    sessionTimeout: '60',
    passwordExpiry: '90',
    loginAttempts: '5',
    
    // Notification settings
    emailNotifications: true,
    pushNotifications: false,
    dailyDigest: true,
    
    // Data settings
    autoBackup: true,
    backupFrequency: 'daily',
    dataPurge: '180',
    
    // Regional settings
    defaultLanguage: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    timezone: 'UTC+8'
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setSettings(prev => ({ ...prev, [name]: checkbox.checked }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleSaveSettings = () => {
    setLoading(true);
    
    // Simulating API call to save settings
    setTimeout(() => {
      setLoading(false);
      alert('Settings saved successfully!');
    }, 1500);
  };
  
  const handleResetSettings = () => {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
      setSettings({
        systemMode: 'production',
        debugLoggingEnabled: false,
        maintenanceMode: false,
        mfaRequired: true,
        sessionTimeout: '60',
        passwordExpiry: '90',
        loginAttempts: '5',
        emailNotifications: true,
        pushNotifications: false,
        dailyDigest: true,
        autoBackup: true,
        backupFrequency: 'daily',
        dataPurge: '180',
        defaultLanguage: 'en',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        timezone: 'UTC+8'
      });
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Settings</h1>
        <div className="flex space-x-2">
          <button
            onClick={handleResetSettings}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <RefreshCw size={18} className="mr-1" />
            Reset to Default
          </button>
          <button
            onClick={handleSaveSettings}
            disabled={loading}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} className="mr-1" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <Database size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">System Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="systemMode" className="block text-sm font-medium text-gray-700 mb-1">
                System Mode
              </label>
              <select
                id="systemMode"
                name="systemMode"
                value={settings.systemMode}
                onChange={handleInputChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              >
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>
            
            <div className="flex items-center">
              <input
                id="debugLoggingEnabled"
                name="debugLoggingEnabled"
                type="checkbox"
                checked={settings.debugLoggingEnabled}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="debugLoggingEnabled" className="ml-2 block text-sm text-gray-700">
                Enable Debug Logging
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                id="maintenanceMode"
                name="maintenanceMode"
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="maintenanceMode" className="ml-2 block text-sm text-gray-700">
                Enable Maintenance Mode
              </label>
            </div>
          </div>
        </div>
        
        {/* Security Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <ShieldCheck size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">Security Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                id="mfaRequired"
                name="mfaRequired"
                type="checkbox"
                checked={settings.mfaRequired}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="mfaRequired" className="ml-2 block text-sm text-gray-700">
                Require Multi-Factor Authentication for Admin Users
              </label>
            </div>
            
            <div>
              <label htmlFor="sessionTimeout" className="block text-sm font-medium text-gray-700 mb-1">
                Session Timeout (minutes)
              </label>
              <input
                type="number"
                id="sessionTimeout"
                name="sessionTimeout"
                value={settings.sessionTimeout}
                onChange={handleInputChange}
                min="15"
                max="240"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              />
            </div>
            
            <div>
              <label htmlFor="passwordExpiry" className="block text-sm font-medium text-gray-700 mb-1">
                Password Expiry (days)
              </label>
              <input
                type="number"
                id="passwordExpiry"
                name="passwordExpiry"
                value={settings.passwordExpiry}
                onChange={handleInputChange}
                min="30"
                max="365"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              />
            </div>
            
            <div>
              <label htmlFor="loginAttempts" className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Failed Login Attempts
              </label>
              <input
                type="number"
                id="loginAttempts"
                name="loginAttempts"
                value={settings.loginAttempts}
                onChange={handleInputChange}
                min="3"
                max="10"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              />
            </div>
          </div>
        </div>
        
        {/* Notification Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <Bell size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">Notification Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                id="emailNotifications"
                name="emailNotifications"
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="emailNotifications" className="ml-2 block text-sm text-gray-700">
                Enable Email Notifications
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                id="pushNotifications"
                name="pushNotifications"
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="pushNotifications" className="ml-2 block text-sm text-gray-700">
                Enable Push Notifications
              </label>
            </div>
            
            <div className="flex items-center">
              <input
                id="dailyDigest"
                name="dailyDigest"
                type="checkbox"
                checked={settings.dailyDigest}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="dailyDigest" className="ml-2 block text-sm text-gray-700">
                Send Daily Digest to Admins
              </label>
            </div>
          </div>
        </div>
        
        {/* Data Management Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <Database size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">Data Management</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                id="autoBackup"
                name="autoBackup"
                type="checkbox"
                checked={settings.autoBackup}
                onChange={handleInputChange}
                className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
              />
              <label htmlFor="autoBackup" className="ml-2 block text-sm text-gray-700">
                Enable Automatic Backups
              </label>
            </div>
            
            {settings.autoBackup && (
              <div>
                <label htmlFor="backupFrequency" className="block text-sm font-medium text-gray-700 mb-1">
                  Backup Frequency
                </label>
                <select
                  id="backupFrequency"
                  name="backupFrequency"
                  value={settings.backupFrequency}
                  onChange={handleInputChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
                >
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}
            
            <div>
              <label htmlFor="dataPurge" className="block text-sm font-medium text-gray-700 mb-1">
                Data Retention Period (days)
              </label>
              <input
                type="number"
                id="dataPurge"
                name="dataPurge"
                value={settings.dataPurge}
                onChange={handleInputChange}
                min="30"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              />
            </div>
          </div>
        </div>
        
        {/* Regional Settings */}
        <div className="bg-white rounded-lg shadow-md p-6 md:col-span-2">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <Globe size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">Regional Settings</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="defaultLanguage" className="block text-sm font-medium text-gray-700 mb-1">
                Default Language
              </label>
              <select
                id="defaultLanguage"
                name="defaultLanguage"
                value={settings.defaultLanguage}
                onChange={handleInputChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              >
                <option value="en">English</option>
                <option value="zh">Chinese</option>
                <option value="ms">Malay</option>
                <option value="ko">Korean</option>
                <option value="ja">Japanese</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="dateFormat" className="block text-sm font-medium text-gray-700 mb-1">
                Date Format
              </label>
              <select
                id="dateFormat"
                name="dateFormat"
                value={settings.dateFormat}
                onChange={handleInputChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="timeFormat" className="block text-sm font-medium text-gray-700 mb-1">
                Time Format
              </label>
              <select
                id="timeFormat"
                name="timeFormat"
                value={settings.timeFormat}
                onChange={handleInputChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              >
                <option value="12h">12-hour (AM/PM)</option>
                <option value="24h">24-hour</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-1">
                Default Timezone
              </label>
              <select
                id="timezone"
                name="timezone"
                value={settings.timezone}
                onChange={handleInputChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-burgundy focus:ring focus:ring-burgundy focus:ring-opacity-50"
              >
                <option value="UTC+0">UTC+0 (London, Lisbon)</option>
                <option value="UTC+1">UTC+1 (Paris, Berlin)</option>
                <option value="UTC+8">UTC+8 (Kuala Lumpur, Singapore)</option>
                <option value="UTC+9">UTC+9 (Tokyo, Seoul)</option>
                <option value="UTC-5">UTC-5 (New York, Toronto)</option>
                <option value="UTC-8">UTC-8 (Los Angeles, Vancouver)</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* User Management */}
        <div className="bg-white rounded-lg shadow-md p-6 md:col-span-2">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-full bg-navy/10 mr-3">
              <Users size={20} className="text-navy" />
            </div>
            <h2 className="text-lg font-semibold">Admin Users</h2>
          </div>
          
          <p className="text-sm text-gray-600 mb-4">
            Manage admin users and their permissions. Admin users have access to this administration portal.
          </p>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Active
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">Admin User</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    admin@example.com
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Super Admin
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    Just now
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">Edit</button>
                      <button className="text-red-600 hover:text-red-900">Remove</button>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">Camp Manager</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    manager@example.com
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Manager
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    2 hours ago
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">Edit</button>
                      <button className="text-red-600 hover:text-red-900">Remove</button>
                    </div>
                  </td>
                </tr>
                {/* Add user row */}
                <tr>
                  <td colSpan={5} className="px-6 py-4">
                    <button
                      className="flex items-center text-sm text-burgundy hover:text-burgundy-dark"
                      onClick={() => console.log('Add admin user')}
                    >
                      <Plus size={16} className="mr-1" />
                      Add Admin User
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;