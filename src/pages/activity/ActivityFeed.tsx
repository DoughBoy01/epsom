import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Filter } from 'lucide-react';

import ActivityCard from './ActivityCard';
import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import type { Activity } from '../../lib/supabase';

const ActivityFeed = () => {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'today', 'yesterday'
  const [searchQuery, setSearchQuery] = useState('');
  const { student, fetchStudentData } = useStudentStore();
  
  useEffect(() => {
    // Fetch student data if not already loaded
    if (!student) {
      fetchStudentData();
    }
  }, [student, fetchStudentData]);
  
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        
        let query = supabase
          .from('activities')
          .select('*')
          .order('created_at', { ascending: false });
          
        // Filter by camp if student has a camp
        if (student?.camp_id) {
          query = query.eq('camp_id', student.camp_id);
        }
          
        // Apply time filters
        if (filter === 'today') {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          query = query.gte('start_time', today.toISOString());
        } else if (filter === 'yesterday') {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          yesterday.setHours(0, 0, 0, 0);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          query = query
            .gte('start_time', yesterday.toISOString())
            .lt('start_time', today.toISOString());
        }
        
        // Apply search if present
        if (searchQuery) {
          query = query.ilike('title', `%${searchQuery}%`);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        setActivities(data as Activity[] || []);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchActivities();
  }, [filter, searchQuery, student]);

  // Mock data for development (remove when connected to Supabase)
  useEffect(() => {
    if (loading && activities.length === 0) {
      const mockActivities: Activity[] = [
        {
          id: '1',
          title: 'Swimming Session',
          description: 'Students learned advanced swimming techniques',
          location: 'Swimming Pool',
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 3600000).toISOString(),
          image_url: 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          created_at: new Date().toISOString(),
          camp_id: student?.camp_id
        },
        {
          id: '2',
          title: 'Art & Craft Workshop',
          description: 'Students created beautiful paintings and crafts',
          location: 'Art Studio',
          start_time: new Date(Date.now() - 3600000).toISOString(),
          end_time: new Date().toISOString(),
          image_url: 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          camp_id: student?.camp_id
        },
        {
          id: '3',
          title: 'Tennis Practice',
          description: 'Tennis practice focused on serve techniques',
          location: 'Tennis Courts',
          start_time: new Date(Date.now() - 86400000).toISOString(),
          end_time: new Date(Date.now() - 82800000).toISOString(),
          image_url: 'https://images.pexels.com/photos/2403641/pexels-photo-2403641.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          camp_id: student?.camp_id
        },
        {
          id: '4',
          title: 'Cooking Class',
          description: 'Students prepared delicious healthy meals',
          location: 'Dining Hall',
          start_time: new Date(Date.now() - 90000000).toISOString(),
          end_time: new Date(Date.now() - 86400000).toISOString(),
          image_url: 'https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
          created_at: new Date(Date.now() - 90000000).toISOString(),
          camp_id: student?.camp_id
        },
      ];
      
      // Apply filters to mock data
      let filteredActivities = mockActivities;
      if (filter === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        filteredActivities = mockActivities.filter(
          (a) => new Date(a.start_time) >= today
        );
      } else if (filter === 'yesterday') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        filteredActivities = mockActivities.filter(
          (a) => new Date(a.start_time) >= yesterday && new Date(a.start_time) < today
        );
      }
      
      // Apply search
      if (searchQuery) {
        filteredActivities = filteredActivities.filter(
          (a) => a.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      
      setActivities(filteredActivities);
      setLoading(false);
    }
  }, [loading, activities.length, filter, searchQuery, student]);
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('activities.title')}</h1>
      
      {/* Camp information */}
      {student?.camp_id && (
        <div className="bg-navy text-white rounded-lg shadow-md p-4 mb-6">
          <p className="font-medium">Viewing activities for camp: {student?.camp_id}</p>
        </div>
      )}
      
      {/* Search and filter bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('common.search')}
              className="input pl-10"
            />
          </div>
          
          <div className="flex space-x-2">
            <div className="relative inline-block">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Filter size={16} className="inline mr-1" />
                Filter
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="input py-2"
              >
                <option value="all">{t('activities.all')}</option>
                <option value="today">{t('activities.today')}</option>
                <option value="yesterday">{t('activities.yesterday')}</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      
      {/* Activities list */}
      <div className="space-y-6">
        {loading ? (
          <div className="animate-pulse space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-md h-64"></div>
            ))}
          </div>
        ) : activities.length > 0 ? (
          activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} fullSize />
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">{t('activities.noActivities')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;