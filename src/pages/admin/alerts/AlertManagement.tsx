import { useState, useEffect } from 'react';
import { Plus, Edit, Trash, Search, Filter, Eye, AlertTriangle, Bell, Users, Calendar } from 'lucide-react';

// Alert type definition
interface Alert {
  id: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  start_date: string;
  end_date: string;
  target_camps: string[] | null; // Array of camp IDs
  is_active: boolean;
  created_at: string;
  created_by: string;
}

// Camp type definition for dropdown
interface Camp {
  id: string;
  name: string;
}

const AlertManagement = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [camps, setCamps] = useState<Camp[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showActiveOnly, setShowActiveOnly] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  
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
      
      // Mock data for alerts
      const mockAlerts: Alert[] = [
        {
          id: '1',
          title: 'Weather Alert: Heavy Rain Expected',
          message: 'Due to forecasted heavy rainfall, all outdoor activities scheduled for tomorrow will be moved indoors. Please ensure your child brings appropriate footwear for indoor activities.',
          priority: 'medium',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 86400000).toISOString(), // tomorrow
          target_camps: ['11111111-1111-1111-1111-111111111111'],
          is_active: true,
          created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          created_by: 'Admin User'
        },
        {
          id: '2',
          title: 'Schedule Change: Swimming Competition',
          message: 'The swimming competition originally scheduled for Friday has been moved to Saturday morning at 10:00 AM. All participants should arrive by 9:30 AM for registration.',
          priority: 'low',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 172800000).toISOString(), // 2 days from now
          target_camps: ['11111111-1111-1111-1111-111111111111'],
          is_active: true,
          created_at: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
          created_by: 'Admin User'
        },
        {
          id: '3',
          title: 'Urgent: Medical Team On Site',
          message: 'Our medical team will be on site tomorrow for routine health checks. Please ensure your child brings their health card and any prescription medications.',
          priority: 'high',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 86400000).toISOString(), // tomorrow
          target_camps: null, // All camps
          is_active: true,
          created_at: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
          created_by: 'Admin User'
        },
        {
          id: '4',
          title: 'Campus Visitor Policy Update',
          message: 'We have updated our visitor policy. All visitors must now register at least 24 hours in advance and present ID at the security gate.',
          priority: 'low',
          start_date: new Date(Date.now() - 604800000).toISOString(), // 1 week ago
          end_date: new Date(Date.now() - 86400000).toISOString(), // yesterday
          target_camps: null, // All camps
          is_active: false,
          created_at: new Date(Date.now() - 691200000).toISOString(), // 8 days ago
          created_by: 'Admin User'
        },
        {
          id: '5',
          title: 'CRITICAL: Evacuation Drill Today',
          message: 'We will be conducting a mandatory evacuation drill today at 2:00 PM. All staff and students must participate. This is only a drill.',
          priority: 'critical',
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 43200000).toISOString(), // 12 hours from now
          target_camps: null, // All camps
          is_active: true,
          created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          created_by: 'Admin User'
        }
      ];
      
      // Filter alerts based on user selections
      let filteredAlerts = mockAlerts;
      
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        filteredAlerts = filteredAlerts.filter(
          alert => 
            alert.title.toLowerCase().includes(search) || 
            alert.message.toLowerCase().includes(search)
        );
      }
      
      if (selectedPriority !== 'all') {
        filteredAlerts = filteredAlerts.filter(
          alert => alert.priority === selectedPriority
        );
      }
      
      if (showActiveOnly) {
        const now = new Date().toISOString();
        filteredAlerts = filteredAlerts.filter(
          alert => alert.is_active && alert.start_date <= now && alert.end_date >= now
        );
      }
      
      setAlerts(filteredAlerts);
    }, 1000);
  }, [searchQuery, selectedPriority, showActiveOnly]);
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    });
  };
  
  // Check if alert is current active
  const isAlertActive = (alert: Alert) => {
    const now = new Date().toISOString();
    return alert.is_active && alert.start_date <= now && alert.end_date >= now;
  };
  
  // Get status label and styling
  const getAlertStatus = (alert: Alert) => {
    if (!alert.is_active) {
      return { label: 'Inactive', className: 'bg-gray-100 text-gray-800' };
    }
    
    const now = new Date().toISOString();
    
    if (alert.start_date > now) {
      return { label: 'Scheduled', className: 'bg-blue-100 text-blue-800' };
    } else if (alert.end_date < now) {
      return { label: 'Expired', className: 'bg-gray-100 text-gray-800' };
    } else {
      return { label: 'Active', className: 'bg-green-100 text-green-800' };
    }
  };
  
  // Get priority label and styling
  const getPriorityStyle = (priority: string) => {
    switch(priority) {
      case 'low':
        return { label: 'Low', className: 'bg-blue-100 text-blue-800' };
      case 'medium':
        return { label: 'Medium', className: 'bg-yellow-100 text-yellow-800' };
      case 'high':
        return { label: 'High', className: 'bg-orange-100 text-orange-800' };
      case 'critical':
        return { label: 'Critical', className: 'bg-red-100 text-red-800' };
      default:
        return { label: 'Unknown', className: 'bg-gray-100 text-gray-800' };
    }
  };
  
  // Get camps targeted by the alert
  const getTargetCamps = (alert: Alert) => {
    if (!alert.target_camps || alert.target_camps.length === 0) {
      return 'All Camps';
    }
    
    return alert.target_camps.map(campId => {
      const camp = camps.find(c => c.id === campId);
      return camp ? camp.name : 'Unknown Camp';
    }).join(', ');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Emergency Alert System</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => console.log('Create alert')}
            className="bg-burgundy hover:bg-burgundy-dark text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus size={18} className="mr-1" />
            Create Alert
          </button>
        </div>
      </div>
      
      {/* Current Active Alerts Section */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
          <Bell className="mr-2 text-burgundy" size={20} />
          Current Active Alerts
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="bg-gray-100 p-4 rounded-lg animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))
          ) : (
            alerts.filter(isAlertActive).length > 0 ? (
              alerts.filter(isAlertActive).map(alert => {
                const priority = getPriorityStyle(alert.priority);
                
                return (
                  <div 
                    key={alert.id} 
                    className={`border-l-4 p-4 rounded-lg shadow ${
                      alert.priority === 'critical' 
                        ? 'border-red-500 bg-red-50' 
                        : alert.priority === 'high'
                          ? 'border-orange-500 bg-orange-50'
                          : alert.priority === 'medium'
                            ? 'border-yellow-500 bg-yellow-50'
                            : 'border-blue-500 bg-blue-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="text-gray-900 font-medium">{alert.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.className}`}>
                        {priority.label} Priority
                      </span>
                    </div>
                    
                    <p className="mt-2 text-gray-700">{alert.message}</p>
                    
                    <div className="mt-4 flex items-center text-sm text-gray-500">
                      <Calendar size={14} className="mr-1" />
                      <span>Active until: {formatDate(alert.end_date)}</span>
                    </div>
                    
                    <div className="mt-1 flex items-center text-sm text-gray-500">
                      <Users size={14} className="mr-1" />
                      <span>Target: {getTargetCamps(alert)}</span>
                    </div>
                    
                    <div className="mt-3 flex justify-end space-x-2">
                      <button
                        onClick={() => console.log('Edit alert:', alert.id)}
                        className="text-sm text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => console.log('End alert:', alert.id)}
                        className="text-sm text-red-600 hover:text-red-900"
                      >
                        End Now
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full bg-gray-50 p-8 rounded-lg text-center">
                <AlertTriangle className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No active alerts at this time.</p>
              </div>
            )
          )}
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-end space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              <Search size={16} className="inline mr-1" />
              Search Alerts
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or message..."
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm"
            />
          </div>
          
          <div className="w-full md:w-48">
            <label htmlFor="priority-filter" className="block text-sm font-medium text-gray-700 mb-1">
              <Filter size={16} className="inline mr-1" />
              Filter by Priority
            </label>
            <select
              id="priority-filter"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-burgundy focus:border-burgundy sm:text-sm rounded-md"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <input
              id="active-only"
              type="checkbox"
              checked={showActiveOnly}
              onChange={(e) => setShowActiveOnly(e.target.checked)}
              className="h-4 w-4 text-burgundy focus:ring-burgundy border-gray-300 rounded"
            />
            <label htmlFor="active-only" className="ml-2 block text-sm text-gray-700">
              Show active alerts only
            </label>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Alert
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Target
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start/End
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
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
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-40 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-64"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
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
              ) : alerts.length > 0 ? (
                alerts.map((alert) => {
                  const priority = getPriorityStyle(alert.priority);
                  const status = getAlertStatus(alert);
                  
                  return (
                    <tr key={alert.id}>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">{alert.message}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.className}`}>
                          {alert.priority === 'critical' && <AlertTriangle size={12} className="mr-1" />}
                          {priority.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getTargetCamps(alert)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="text-xs">Start: {formatDate(alert.start_date)}</div>
                        <div className="text-xs">End: {formatDate(alert.end_date)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => console.log('View alert:', alert.id)}
                            className="text-navy hover:text-navy-dark"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => console.log('Edit alert:', alert.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => console.log('Delete alert:', alert.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No alerts found. Create a new alert or adjust your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AlertManagement;