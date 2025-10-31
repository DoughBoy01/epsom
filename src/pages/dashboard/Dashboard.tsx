import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { 
  Camera, 
  Calendar, 
  MessageCircle, 
  User, 
  Clock, 
  MapPin,
  ChevronRight,
  Phone,
  AlertCircle,
  WifiOff,
  ArrowRight,
  Sparkles
} from 'lucide-react';

import { WellnessWidget } from './WellnessWidget';
import ActivityHighlight from './ActivityHighlight';
import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import type { Activity } from '../../lib/supabase';
import StudentGreeting from './StudentGreeting';

export default function Dashboard() {
  const { t } = useTranslation();
  const { student, camp, fetchStudentData } = useStudentStore();
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [upcomingActivities, setUpcomingActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    // Fetch student data if not already loaded
    if (!student) {
      fetchStudentData();
    }
  }, [student, fetchStudentData]);

  useEffect(() => {
    const fetchActivitiesData = async () => {
      if (!student?.camp_id) return;
      
      try {
        setLoading(true);
        setConnectionError(false);
        
        const now = new Date();
        
        // Fetch recent activities (past 24 hours)
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        
        // Run both queries in parallel
        const [recentResponse, upcomingResponse, messagesResponse] = await Promise.all([
          // Recent activities
          supabase
            .from('activities')
            .select('*')
            .eq('camp_id', student.camp_id)
            .gte('start_time', yesterday.toISOString())
            .lt('start_time', now.toISOString())
            .order('start_time', { ascending: false })
            .limit(3),
            
          // Upcoming activities
          supabase
            .from('activities')
            .select('*')
            .eq('camp_id', student.camp_id)
            .gte('start_time', now.toISOString())
            .order('start_time', { ascending: true })
            .limit(3),
            
          // Check for unread messages
          supabase.auth.getSession().then(async ({ data: sessionData }) => {
            if (sessionData.session) {
              const userId = sessionData.session.user.id;
              
              return supabase
                .from('messages')
                .select('*')
                .eq('recipient_id', userId)
                .eq('read', false)
                .limit(1);
            }
            return { data: null, error: null };
          })
        ]);
        
        // Handle any errors
        if (recentResponse.error) throw recentResponse.error;
        if (upcomingResponse.error) throw upcomingResponse.error;
        
        // Update state with the data all at once to prevent multiple re-renders
        setRecentActivities(recentResponse.data || []);
        setUpcomingActivities(upcomingResponse.data || []);
        
        // Check if there are unread messages
        if (messagesResponse && messagesResponse.data && messagesResponse.data.length > 0) {
          setHasUnreadMessages(true);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setConnectionError(true);
        // Reset the activities arrays to empty on error
        setRecentActivities([]);
        setUpcomingActivities([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchActivitiesData();
    
  }, [student]); // Only depend on student to prevent unnecessary refetches

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return t('common.today');
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return t('common.tomorrow');
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner with Camp Info */}
      {camp && (
        <div className="bg-gradient-to-r from-navy to-navy-light text-white rounded-lg shadow-md p-6 overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/8535214/pexels-photo-8535214.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">{t('common.welcome')}</h1>
              <p className="mb-4 text-lg">{camp.name}</p>
              <div className="flex items-center space-x-4 text-sm">
                <span className="bg-white/20 rounded-full px-3 py-1 backdrop-blur-sm">
                  {new Date(camp.start_date).toLocaleDateString()} - {new Date(camp.end_date).toLocaleDateString()}
                </span>
              </div>
            </div>
            {student && (
              <div className="mt-4 md:mt-0 flex items-center">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <p className="text-sm opacity-80">Student</p>
                  <p className="font-medium">{student.full_name}</p>
                  <Link to="/student" className="text-sm flex items-center mt-2 text-white/80 hover:text-white">
                    View details <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Student greeting - fun and playful component */}
      {student && (
        <StudentGreeting student={student} />
      )}
      
      {connectionError && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start">
          <WifiOff className="text-amber-500 mr-3 flex-shrink-0" size={20} />
          <div>
            <h3 className="font-medium text-amber-800">Connection issue detected</h3>
            <p className="text-amber-700 text-sm">There was a problem connecting to the server. Please check your internet connection and try refreshing the page.</p>
          </div>
        </div>
      )}
      
      {/* Today's Highlights Section */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden transform transition-transform hover:scale-[1.01] duration-300">
        <div className="p-4 border-b border-gray-100 flex items-center">
          <Sparkles size={18} className="text-burgundy mr-2" />
          <h2 className="text-lg font-bold text-gray-900">Today's Highlights</h2>
        </div>
        <ActivityHighlight />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Student wellness */}
        <div className="md:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Sparkles size={16} className="text-success mr-2" /> 
            {t('dashboard.studentWellness')}
          </h2>
          <WellnessWidget />
          
          {/* Quick Actions */}
          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <Sparkles size={16} className="text-navy mr-2" /> 
              {t('dashboard.quickActions')}
            </h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="divide-y divide-gray-200">
                <Link to="/messaging" className="flex items-center p-4 hover:bg-gray-50 transition-colors group">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasUnreadMessages ? 'bg-burgundy' : 'bg-navy'} text-white mr-3 group-hover:scale-110 transition-transform`}>
                    <MessageCircle size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium group-hover:text-navy transition-colors">{t('dashboard.messageStaff')}</p>
                    <p className="text-sm text-gray-500">Contact camp coordinators</p>
                  </div>
                  {hasUnreadMessages && (
                    <span className="bg-burgundy text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                      !
                    </span>
                  )}
                </Link>
                
                <Link to="/calendar" className="flex items-center p-4 hover:bg-gray-50 transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-navy text-white flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <p className="font-medium group-hover:text-navy transition-colors">{t('dashboard.viewSchedule')}</p>
                    <p className="text-sm text-gray-500">View full camp schedule</p>
                  </div>
                </Link>
                
                <div className="flex items-center p-4 hover:bg-gray-50 transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-burgundy text-white flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="font-medium group-hover:text-burgundy transition-colors">{t('dashboard.emergencyContact')}</p>
                    <p className="text-sm text-gray-500">Camp Office: +60 12-345-6789</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="md:col-span-2">
          {/* Recent Activities */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Sparkles size={16} className="text-burgundy mr-2" />
                {t('dashboard.recentActivities')}
              </h2>
              <Link to="/activities" className="text-navy text-sm font-medium flex items-center hover:underline">
                {t('common.viewAll')}
                <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-4">
              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors group">
                      <div className="flex items-start">
                        {activity.image_url && (
                          <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 mr-3">
                            <img 
                              src={activity.image_url} 
                              alt={activity.title} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 group-hover:text-navy transition-colors">{activity.title}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
                            <div className="flex items-center">
                              <Clock size={14} className="mr-1" />
                              <span>{formatTime(activity.start_time)} - {formatTime(activity.end_time)}</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin size={14} className="mr-1" />
                              <span>{activity.location}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <p>No recent activities to display</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Upcoming Events */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Sparkles size={16} className="text-navy mr-2" />
                {t('dashboard.upcomingEvents')}
              </h2>
              <Link to="/calendar" className="text-navy text-sm font-medium flex items-center hover:underline">
                Calendar
                <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-4">
              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : upcomingActivities.length > 0 ? (
                <div className="space-y-4">
                  {upcomingActivities.map((activity) => (
                    <div key={activity.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors group">
                      <div className="flex justify-between items-start">
                        <div className="flex items-start">
                          {activity.image_url && (
                            <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 mr-3">
                              <img 
                                src={activity.image_url} 
                                alt={activity.title} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                          )}
                          <div>
                            <h3 className="font-medium text-gray-900 group-hover:text-navy transition-colors">{activity.title}</h3>
                            <div className="flex flex-wrap text-sm text-gray-500 mt-1">
                              <div className="flex items-center mr-3">
                                <Calendar size={14} className="mr-1" />
                                <span>{formatDate(activity.start_time)}</span>
                              </div>
                              <div className="flex items-center mr-3">
                                <Clock size={14} className="mr-1" />
                                <span>{formatTime(activity.start_time)}</span>
                              </div>
                              <div className="flex items-center">
                                <MapPin size={14} className="mr-1" />
                                <span>{activity.location}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Link 
                    to="/calendar" 
                    className="block text-center py-3 text-navy bg-navy/5 hover:bg-navy/10 rounded-lg transition-colors font-medium mt-2"
                  >
                    View Full Schedule <ArrowRight className="inline ml-1" size={16} />
                  </Link>
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <p>No upcoming events scheduled</p>
                </div>
              )}
              
              {/* Weather Update */}
              <div className="mt-6 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-100 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-blue-800">{t('dashboard.weatherUpdate')}</h3>
                  <span className="text-xs text-blue-500">Updated 1 hour ago</span>
                </div>
                <div className="flex items-center mt-2">
                  <div className="mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500">
                      <circle cx="12" cy="12" r="5" />
                      <path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-blue-800 font-bold text-lg">Sunny, 30°C</p>
                    <p className="text-blue-600">Perfect weather for outdoor activities!</p>
                  </div>
                </div>
                {student?.medical_notes && (
                  <div className="flex items-start mt-4 pt-3 border-t border-blue-200">
                    <AlertCircle size={16} className="text-amber-500 mr-2 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-700 font-medium">Medical Note</p>
                      <p className="text-sm text-gray-600">{student.medical_notes}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* View Media Gallery Button */}
      <Link 
        to="/gallery" 
        className="block bg-gradient-to-r from-navy to-navy-dark text-white p-6 rounded-xl shadow-md text-center hover:shadow-lg transition-all transform hover:-translate-y-1 duration-300 overflow-hidden relative"
      >
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.pexels.com/photos/8535214/pexels-photo-8535214.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3 backdrop-blur-sm">
            <Camera size={32} className="text-white" />
          </div>
          <h3 className="text-xl font-bold mb-2">View Media Gallery</h3>
          <p className="text-white/80">See photos and videos of your child's camp experience</p>
        </div>
      </Link>
    </div>
  );
}