import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format, startOfWeek, endOfWeek, addDays, isToday, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import EventCard from './EventCard';
import ActivityCard from '../activity/ActivityCard';
import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import type { CalendarEvent, Activity } from '../../lib/supabase';

const Calendar = () => {
  const { t } = useTranslation();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const { student, fetchStudentData } = useStudentStore();
  
  // Get the days of the current week
  const startOfCurrentWeek = startOfWeek(currentDate, { weekStartsOn: 1 });
  const endOfCurrentWeek = endOfWeek(currentDate, { weekStartsOn: 1 });
  
  const weekDays = [];
  let day = startOfCurrentWeek;
  while (day <= endOfCurrentWeek) {
    weekDays.push(day);
    day = addDays(day, 1);
  }
  
  useEffect(() => {
    // Fetch student data if not already loaded
    if (!student) {
      fetchStudentData();
    }
  }, [student, fetchStudentData]);
  
  useEffect(() => {
    const fetchCalendarData = async () => {
      try {
        setLoading(true);
        
        let start, end;
        
        // Set date range based on view
        if (view === 'day') {
          start = new Date(currentDate);
          start.setHours(0, 0, 0, 0);
          end = new Date(currentDate);
          end.setHours(23, 59, 59, 999);
        } else if (view === 'week') {
          start = startOfCurrentWeek;
          end = endOfCurrentWeek;
        } else {
          // Month view
          const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
          const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
          start = firstDay;
          end = lastDay;
        }
        
        // Get current user session
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Error getting session:', sessionError);
          return;
        }
        
        if (!sessionData.session) {
          console.log('No active session found');
          setLoading(false);
          return;
        }
        
        const userId = sessionData.session.user.id;
        
        // Fetch events for the current user
        const { data: eventsData, error: eventsError } = await supabase
          .from('events')
          .select('*')
          .eq('user_id', userId)
          .gte('start_time', start.toISOString())
          .lte('start_time', end.toISOString())
          .order('start_time', { ascending: true });
        
        if (eventsError) {
          console.error('Error fetching events:', eventsError);
        } else {
          setEvents(eventsData as CalendarEvent[] || []);
        }
        
        // Fetch activities based on student's camp_id
        if (student?.camp_id) {
          const { data: activitiesData, error: activitiesError } = await supabase
            .from('activities')
            .select('*')
            .eq('camp_id', student.camp_id)
            .gte('start_time', start.toISOString())
            .lte('start_time', end.toISOString())
            .order('start_time', { ascending: true });
          
          if (activitiesError) {
            console.error('Error fetching activities:', activitiesError);
          } else {
            setActivities(activitiesData as Activity[] || []);
          }
        }
      } catch (error) {
        console.error('Error fetching calendar data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCalendarData();
  }, [currentDate, view, startOfCurrentWeek, endOfCurrentWeek, student]);
  
  const navigatePrevious = () => {
    const newDate = new Date(currentDate);
    if (view === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };
  
  const navigateNext = () => {
    const newDate = new Date(currentDate);
    if (view === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };
  
  const goToToday = () => {
    setCurrentDate(new Date());
  };
  
  // Group events and activities by day for week view
  const eventsByDay = weekDays.map(day => {
    return {
      date: day,
      items: [
        ...events.filter(event => {
          const eventDate = new Date(event.start_time);
          return isSameDay(eventDate, day);
        }).map(event => ({ type: 'event', data: event })),
        ...activities.filter(activity => {
          const activityDate = new Date(activity.start_time);
          return isSameDay(activityDate, day);
        }).map(activity => ({ type: 'activity', data: activity }))
      ].sort((a, b) => {
        const aDate = new Date(a.data.start_time);
        const bDate = new Date(b.data.start_time);
        return aDate.getTime() - bDate.getTime();
      })
    };
  });
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('calendar.title')}</h1>
      
      {/* Calendar header */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <div className="flex items-center space-x-4 mb-4 sm:mb-0">
            <button
              onClick={navigatePrevious}
              className="p-2 rounded-full hover:bg-gray-100"
            >
              <ChevronLeft size={20} />
            </button>
            
            <h2 className="text-xl font-medium">
              {view === 'day' && format(currentDate, 'MMMM d, yyyy')}
              {view === 'week' && (
                <>
                  {format(startOfCurrentWeek, 'MMM d')} - {format(endOfCurrentWeek, 'MMM d, yyyy')}
                </>
              )}
              {view === 'month' && format(currentDate, 'MMMM yyyy')}
            </h2>
            
            <button
              onClick={navigateNext}
              className="p-2 rounded-full hover:bg-gray-100"
            >
              <ChevronRight size={20} />
            </button>
            
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm font-medium text-navy border border-navy rounded-md hover:bg-navy hover:text-white transition-colors"
            >
              {t('common.today')}
            </button>
          </div>
          
          <div className="inline-flex rounded-md shadow-sm">
            <button
              onClick={() => setView('day')}
              className={`px-4 py-2 text-sm font-medium rounded-l-md border ${
                view === 'day'
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {t('calendar.day')}
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-4 py-2 text-sm font-medium border-t border-b ${
                view === 'week'
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {t('calendar.week')}
            </button>
            <button
              onClick={() => setView('month')}
              className={`px-4 py-2 text-sm font-medium rounded-r-md border ${
                view === 'month'
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {t('calendar.month')}
            </button>
          </div>
        </div>
      </div>
      
      {/* Day view */}
      {view === 'day' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-4 bg-navy text-white font-medium">
            {format(currentDate, 'EEEE, MMMM d')}
          </div>
          
          <div className="p-4">
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            ) : events.length > 0 || activities.length > 0 ? (
              <div className="space-y-3">
                {[
                  ...events.map(event => ({ type: 'event', data: event })),
                  ...activities.map(activity => ({ type: 'activity', data: activity }))
                ]
                .sort((a, b) => {
                  const aDate = new Date(a.data.start_time);
                  const bDate = new Date(b.data.start_time);
                  return aDate.getTime() - bDate.getTime();
                })
                .map(item => (
                  item.type === 'event' 
                    ? <EventCard key={`event-${item.data.id}`} event={item.data} />
                    : <ActivityCard key={`activity-${item.data.id}`} activity={item.data} />
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-gray-500">
                {t('calendar.noEvents')}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Week view */}
      {view === 'week' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid grid-cols-7 border-b">
            {weekDays.map((day, index) => (
              <div 
                key={index}
                className={`p-4 text-center ${
                  isToday(day) 
                    ? 'bg-navy text-white' 
                    : 'text-gray-800'
                }`}
              >
                <p className="font-medium">{format(day, 'EEE')}</p>
                <p className={`text-lg ${isToday(day) ? 'font-bold' : ''}`}>
                  {format(day, 'd')}
                </p>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 min-h-[400px]">
            {loading ? (
              <div className="col-span-7 p-4">
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            ) : (
              eventsByDay.map((dayData, index) => (
                <div key={index} className="p-2 border-r last:border-r-0">
                  {dayData.items.length > 0 ? (
                    <div className="space-y-2">
                      {dayData.items.map(item => (
                        <div
                          key={`${item.type}-${item.data.id}`}
                          className={`p-2 rounded text-sm ${
                            item.type === 'event'
                              ? item.data.all_day
                                ? 'bg-navy text-white'
                                : 'bg-navy/10 text-navy'
                              : 'bg-burgundy/10 text-burgundy'
                          }`}
                        >
                          <p className="font-medium truncate">{item.data.title}</p>
                          <p className="text-xs truncate">
                            {item.type === 'event' && item.data.all_day 
                              ? 'All day'
                              : format(new Date(item.data.start_time), 'h:mm a')}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                      {/* Empty state */}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
      
      {/* Month view */}
      {view === 'month' && (
        <div className="bg-white rounded-lg shadow-md p-4">
          {/* Simplified month view for demo purposes */}
          <div className="text-center p-8">
            <p className="text-lg text-gray-500 mb-4">
              Month view coming soon!
            </p>
            <p>
              Please use Day or Week view to see your events.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;