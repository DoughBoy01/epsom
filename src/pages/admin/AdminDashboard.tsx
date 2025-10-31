import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Tent,
  Calendar,
  Activity,
  Image,
  TrendingUp,
  AlertTriangle,
  Heart,
  FileText,
  Sparkles,
  ChevronRight,
  Clock,
  PieChart,
  BarChart,
  Search,
  Filter
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface StatsData {
  totalStudents: number;
  totalCamps: number;
  totalActivities: number;
  totalEvents: number;
  activeCamps: number;
  mediaItems: number;
  wellnessReports: number;
  resources: number;
  alerts: number;
}

interface Student {
  id: string;
  name: string;
  parent_id: string;
  grade?: number;
  camp_name?: string;
  created_at: string;
}

interface RecentActivity {
  id: string;
  user_id?: string;
  user_email?: string;
  action: string;
  target: string;
  details?: string;
  created_at: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsData>({
    totalStudents: 0,
    totalCamps: 0,
    totalActivities: 0,
    totalEvents: 0,
    activeCamps: 0,
    mediaItems: 0,
    wellnessReports: 0,
    resources: 0,
    alerts: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch counts from all tables
        const [
          campsResponse,
          studentsResponse,
          activitiesResponse,
          eventsResponse,
          mediaResponse,
          wellnessResponse
        ] = await Promise.all([
          supabase.from('camps').select('id', { count: 'exact', head: true }),
          supabase.from('students').select('id', { count: 'exact', head: true }),
          supabase.from('activities').select('id', { count: 'exact', head: true }),
          supabase.from('events').select('id', { count: 'exact', head: true }),
          supabase.from('media_items').select('id', { count: 'exact', head: true }),
          supabase.from('wellness_reports').select('id', { count: 'exact', head: true }),
        ]);
        
        // Get active camps (where end_date is in the future)
        const today = new Date().toISOString();
        const { count: activeCampsCount } = await supabase
          .from('camps')
          .select('id', { count: 'exact', head: true })
          .gte('end_date', today)
          .eq('archived', false);
          
        // Get count of resources (not implemented in DB yet) and alerts (not implemented in DB yet)
        // In a real application, we would fetch this from actual tables
        
        // Set stats with fetched data
        setStats({
          totalCamps: campsResponse.count || 0,
          totalStudents: studentsResponse.count || 0,
          totalActivities: activitiesResponse.count || 0,
          totalEvents: eventsResponse.count || 0,
          activeCamps: activeCampsCount || 0,
          mediaItems: mediaResponse.count || 0,
          wellnessReports: wellnessResponse.count || 0,
          resources: 7, // Mock count, in a real app this would come from a resources table
          alerts: 2,    // Mock count, in a real app this would come from an alerts table
        });
        
        // Fetch recent students
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select(`
            id,
            name,
            parent_id,
            grade,
            created_at,
            camps(name)
          `)
          .order('created_at', { ascending: false })
          .limit(5);
          
        if (studentsError) {
          console.error("Error fetching students:", studentsError);
        } else {
          // Enhance student data with camp name
          const enhancedStudents = studentsData.map((student: any) => ({
            ...student,
            camp_name: student.camps?.name || 'No Camp'
          }));
          
          setRecentStudents(enhancedStudents);
        }
        
        // In a real application, we would fetch real activity logs
        // For now, we'll create some mock data
        const mockActivities: RecentActivity[] = [
          {
            id: '1',
            user_id: '123',
            user_email: 'admin@example.com',
            action: 'created',
            target: 'camp',
            details: 'Summer Sports Camp 2025',
            created_at: new Date(Date.now() - 30 * 60000).toISOString() // 30 minutes ago
          },
          {
            id: '2',
            user_id: '123',
            user_email: 'admin@example.com',
            action: 'updated',
            target: 'student',
            details: 'Emma Johnson (Camp: Summer Sports)',
            created_at: new Date(Date.now() - 60 * 60000).toISOString() // 1 hour ago
          },
          {
            id: '3',
            user_id: '123',
            user_email: 'admin@example.com',
            action: 'uploaded',
            target: 'media',
            details: '5 photos to Gallery',
            created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString() // 2 hours ago
          },
          {
            id: '4',
            user_id: '123',
            user_email: 'admin@example.com',
            action: 'created',
            target: 'activity',
            details: 'Tennis Workshop',
            created_at: new Date(Date.now() - 3 * 60 * 60000).toISOString() // 3 hours ago
          },
          {
            id: '5',
            user_id: '123',
            user_email: 'admin@example.com',
            action: 'created',
            target: 'alert',
            details: 'Weather Alert: Heavy Rain Expected',
            created_at: new Date(Date.now() - 5 * 60 * 60000).toISOString() // 5 hours ago
          },
          {
            id: '6',
            user_id: '123',
            user_email: 'manager@example.com',
            action: 'updated',
            target: 'camp',
            details: 'Academic Excellence: Updated capacity to 50',
            created_at: new Date(Date.now() - 8 * 60 * 60000).toISOString() // 8 hours ago
          },
        ];
        
        setRecentActivities(mockActivities);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);

  // Filter recent activities based on search query and filter type
  const filteredActivities = recentActivities.filter(activity => {
    // Apply search filter
    const matchesSearch = searchQuery === '' || 
      activity.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (activity.details && activity.details.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (activity.user_email && activity.user_email.toLowerCase().includes(searchQuery.toLowerCase()));
      
    // Apply type filter
    const matchesType = filterType === 'all' || activity.target === filterType;
    
    return matchesSearch && matchesType;
  });

  // Format date relative to now (e.g., "5 minutes ago")
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.round(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    const diffMonths = Math.floor(diffDays / 30);
    return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  };

  // Get icon for activity type
  const getActivityIcon = (target: string) => {
    switch (target) {
      case 'student':
        return <Users className="h-6 w-6 text-blue-500" />;
      case 'camp':
        return <Tent className="h-6 w-6 text-green-500" />;
      case 'activity':
        return <Activity className="h-6 w-6 text-purple-500" />;
      case 'media':
        return <Image className="h-6 w-6 text-pink-500" />;
      case 'alert':
        return <AlertTriangle className="h-6 w-6 text-red-500" />;
      default:
        return <Sparkles className="h-6 w-6 text-gray-500" />;
    }
  };

  // Navigation cards for the admin dashboard
  const navCards = [
    {
      title: 'Camp Management',
      description: 'Create and manage camps, upload batch data',
      icon: <Tent className="h-8 w-8 text-burgundy" />,
      path: '/admin/camps',
      stat: stats.totalCamps,
      statLabel: 'Total Camps',
      activeStat: stats.activeCamps,
      activeStatLabel: 'Active Camps',
      color: 'from-green-50 to-green-100 border-green-200'
    },
    {
      title: 'Event Management',
      description: 'Schedule events, assign staff, set capacity',
      icon: <Calendar className="h-8 w-8 text-burgundy" />,
      path: '/admin/events',
      stat: stats.totalEvents,
      statLabel: 'Total Events',
      color: 'from-blue-50 to-blue-100 border-blue-200'
    },
    {
      title: 'Student Registration',
      description: 'Register students, upload batch registrations',
      icon: <Users className="h-8 w-8 text-burgundy" />,
      path: '/admin/students',
      stat: stats.totalStudents,
      statLabel: 'Registered Students',
      color: 'from-indigo-50 to-indigo-100 border-indigo-200'
    },
    {
      title: 'Media Management',
      description: 'Upload and organize photos and videos',
      icon: <Image className="h-8 w-8 text-burgundy" />,
      path: '/admin/media',
      stat: stats.mediaItems,
      statLabel: 'Media Items',
      color: 'from-pink-50 to-pink-100 border-pink-200'
    },
    {
      title: 'Activity Planning',
      description: 'Create activities, set age restrictions',
      icon: <Activity className="h-8 w-8 text-burgundy" />,
      path: '/admin/activities',
      stat: stats.totalActivities,
      statLabel: 'Planned Activities',
      color: 'from-purple-50 to-purple-100 border-purple-200'
    },
    {
      title: 'Wellness Monitoring',
      description: 'Track health checks, medications, diet needs',
      icon: <Heart className="h-8 w-8 text-burgundy" />,
      path: '/admin/wellness',
      stat: stats.wellnessReports,
      statLabel: 'Wellness Reports',
      color: 'from-red-50 to-red-100 border-red-200'
    },
    {
      title: 'Resource Management',
      description: 'Manage materials, equipment, and resources',
      icon: <FileText className="h-8 w-8 text-burgundy" />,
      path: '/admin/resources',
      stat: stats.resources,
      statLabel: 'Resources',
      color: 'from-yellow-50 to-yellow-100 border-yellow-200'
    },
    {
      title: 'Emergency Alerts',
      description: 'Create high-visibility alerts for immediate display',
      icon: <AlertTriangle className="h-8 w-8 text-burgundy" />,
      path: '/admin/alerts',
      stat: stats.alerts,
      statLabel: 'Active Alerts',
      color: 'from-orange-50 to-orange-100 border-orange-200'
    }
  ];

  return (
    <div>
      {/* Header with Quick Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage all aspects of Epsom College summer camps</p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white p-3 rounded-lg shadow-sm flex items-center">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Students</p>
              <p className="text-lg font-semibold">{loading ? '...' : stats.totalStudents}</p>
            </div>
          </div>
          
          <div className="bg-white p-3 rounded-lg shadow-sm flex items-center">
            <div className="bg-green-100 p-2 rounded-full mr-3">
              <Tent className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Camps</p>
              <p className="text-lg font-semibold">{loading ? '...' : stats.activeCamps}</p>
            </div>
          </div>
          
          <div className="bg-white p-3 rounded-lg shadow-sm flex items-center">
            <div className="bg-red-100 p-2 rounded-full mr-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Alerts</p>
              <p className="text-lg font-semibold">{loading ? '...' : stats.alerts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid of Nav Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
        {navCards.map((card, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${card.color} rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border`}
            onClick={() => navigate(card.path)}
          >
            <div className="flex justify-between items-start">
              <div className="bg-burgundy/10 p-3 rounded-lg">
                {card.icon}
              </div>
              
              <div className="text-right">
                {loading ? (
                  <div className="h-7 w-16 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-gray-900">{card.stat}</p>
                    <p className="text-sm text-gray-500">{card.statLabel}</p>
                  </>
                )}
              </div>
            </div>
            
            <h2 className="text-lg font-semibold mt-4">{card.title}</h2>
            <p className="text-gray-600 text-sm mt-1">{card.description}</p>
            
            {card.activeStat !== undefined && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                {loading ? (
                  <div className="h-5 w-24 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                  <p className="text-sm">
                    <span className="font-medium text-burgundy">{card.activeStat}</span>
                    <span className="text-gray-500"> {card.activeStatLabel}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Recent Activity and Students Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Log */}
        <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Recent Activity</h2>
            <button className="text-navy text-sm font-medium flex items-center hover:underline">
              View All
              <ChevronRight size={16} />
            </button>
          </div>
          
          <div className="mb-4">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative w-full md:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input 
                  type="text"
                  placeholder="Search activities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-3 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent"
                />
              </div>
              
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="block w-full md:w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-navy focus:border-navy rounded-md"
              >
                <option value="all">All Activities</option>
                <option value="camp">Camps</option>
                <option value="student">Students</option>
                <option value="activity">Activities</option>
                <option value="media">Media</option>
                <option value="alert">Alerts</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg animate-pulse">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
              ))
            ) : filteredActivities.length > 0 ? (
              filteredActivities.map(activity => (
                <div key={activity.id} className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-start">
                    <div className="bg-white p-2 rounded-full shadow-sm mr-3">
                      {getActivityIcon(activity.target)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">
                          <span className="capitalize">{activity.action}</span> {activity.target}
                        </p>
                        <p className="text-sm text-gray-500">{formatRelativeTime(activity.created_at)}</p>
                      </div>
                      <p className="text-gray-600 text-sm mt-1">{activity.details}</p>
                      <p className="text-xs text-gray-500 mt-2">by {activity.user_email}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No activities found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Recent Students / Tasks */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Recent Students</h2>
            <p className="text-sm text-gray-500">Recently registered students</p>
          </div>
          
          <div className="space-y-3 mb-6">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="border-l-4 border-navy pl-3 py-2 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))
            ) : recentStudents.length > 0 ? (
              recentStudents.map((student) => (
                <div key={student.id} className="border-l-4 border-navy pl-3 py-2 hover:bg-gray-50">
                  <p className="font-medium text-gray-900">{student.name}</p>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-500">
                      {student.camp_name} {student.grade && `• Grade ${student.grade}`}
                    </span>
                    <button 
                      onClick={() => navigate(`/admin/students?id=${student.id}`)}
                      className="text-xs text-navy hover:underline"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                <p>No recent students to display.</p>
              </div>
            )}
          </div>
          
          <div className="border-t border-gray-200 pt-4">
            <h2 className="text-lg font-semibold mb-3">Upcoming Tasks</h2>
            <div className="space-y-3">
              <div className="border-l-4 border-amber-500 pl-3 py-2 hover:bg-amber-50 cursor-pointer">
                <p className="font-medium text-gray-900">Student registrations review</p>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <Clock size={14} className="mr-1" />
                  <span>Due today</span>
                </div>
              </div>
              <div className="border-l-4 border-green-500 pl-3 py-2 hover:bg-green-50 cursor-pointer">
                <p className="font-medium text-gray-900">Approve media uploads</p>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <Clock size={14} className="mr-1" />
                  <span>Due tomorrow</span>
                </div>
              </div>
              <div className="border-l-4 border-blue-500 pl-3 py-2 hover:bg-blue-50 cursor-pointer">
                <p className="font-medium text-gray-900">Prepare fall semester camps</p>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <Clock size={14} className="mr-1" />
                  <span>Due in 3 days</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Performance Metrics */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <BarChart size={20} className="mr-2 text-navy" />
            Camp Enrollment
          </h2>
          
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 mb-2">Enrollment data visualization will appear here</p>
              <p className="text-sm text-gray-400">Connect to a charting library to display enrollment data by camp</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <PieChart size={20} className="mr-2 text-burgundy" />
            Activity Participation
          </h2>
          
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 mb-2">Activity participation data will appear here</p>
              <p className="text-sm text-gray-400">Connect to a charting library to display student participation by activity type</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* System Status */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">System Status</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <h3 className="font-medium text-green-800">Database</h3>
            </div>
            <p className="text-green-600 text-sm mt-1">Operational</p>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <h3 className="font-medium text-green-800">Storage</h3>
            </div>
            <p className="text-green-600 text-sm mt-1">Operational</p>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <h3 className="font-medium text-green-800">Authentication</h3>
            </div>
            <p className="text-green-600 text-sm mt-1">Operational</p>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <h3 className="font-medium text-green-800">API</h3>
            </div>
            <p className="text-green-600 text-sm mt-1">Operational</p>
          </div>
        </div>
        
        <div className="mt-4 text-sm text-gray-500 flex items-center">
          <Clock size={14} className="mr-1" />
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;