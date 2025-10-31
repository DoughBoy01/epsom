import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Phone, AlertCircle, Utensils } from 'lucide-react';

import WellnessWidget from './WellnessWidget';
import { supabase } from '../../lib/supabase';
import { useStudentStore } from '../../stores/studentStore';
import type { Student, WellnessReport, Camp } from '../../lib/supabase';

const StudentInfo = () => {
  const { t } = useTranslation();
  const { student, camp, fetchStudentData } = useStudentStore();
  const [wellnessReports, setWellnessReports] = useState<WellnessReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'wellness' | 'meals'>('details');
  
  useEffect(() => {
    // Fetch student data if not already loaded
    if (!student) {
      fetchStudentData();
    }
  }, [student, fetchStudentData]);
  
  useEffect(() => {
    const fetchWellnessReports = async () => {
      try {
        setLoading(true);
        
        if (!student) return;
        
        // Fetch wellness reports
        const { data: reportsData, error: reportsError } = await supabase
          .from('wellness_reports')
          .select('*')
          .eq('student_id', student.id)
          .order('date', { ascending: false });
        
        if (reportsError) throw reportsError;
        
        setWellnessReports(reportsData as WellnessReport[] || []);
      } catch (error) {
        console.error('Error fetching wellness reports:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWellnessReports();
  }, [student]);

  // Mock data for development (remove when connected to Supabase)
  useEffect(() => {
    if (loading && !student) {
      const mockStudent: Student = {
        id: 'student-1',
        parent_id: 'user-1',
        full_name: 'Emma Johnson',
        age: 12,
        grade: '7th Grade',
        avatar_url: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        dietary_notes: 'No nuts, lactose intolerant',
        medical_notes: 'Mild asthma, carries inhaler',
        emergency_contact: '+60 12-345-6789',
        camp_id: '11111111-1111-1111-1111-111111111111'
      };
      
      const mockCamp: Camp = {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Summer Sports Camp',
        description: 'Sports and outdoor activities focused camp',
        start_date: '2025-06-15',
        end_date: '2025-07-15',
        created_at: new Date().toISOString()
      };
      
      const mockWellnessReports: WellnessReport[] = [
        {
          id: '1',
          student_id: 'student-1',
          date: new Date().toISOString(),
          mood: 'happy',
          participation_level: 'excellent',
          notes: 'Emma had a great day today! She participated in all activities with enthusiasm.',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          student_id: 'student-1',
          date: new Date(Date.now() - 86400000).toISOString(),
          mood: 'ok',
          participation_level: 'good',
          notes: 'Emma seemed a bit tired today but still participated in most activities.',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ];
      
      useStudentStore.setState({ student: mockStudent, camp: mockCamp });
      setWellnessReports(mockWellnessReports);
      setLoading(false);
    }
  }, [loading, student]);
  
  // Mock meal plan data
  const mealPlan = [
    {
      day: 'Monday',
      breakfast: 'Cereal with fresh fruit, yogurt',
      lunch: 'Chicken sandwich, vegetable sticks, apple',
      dinner: 'Grilled fish, rice, mixed vegetables',
      snack: 'Fruit and granola bar',
    },
    {
      day: 'Tuesday',
      breakfast: 'Eggs and toast, orange juice',
      lunch: 'Pasta with tomato sauce, green salad, fruit cup',
      dinner: 'Chicken stir-fry with vegetables, rice',
      snack: 'Trail mix and fruit',
    },
    {
      day: 'Wednesday',
      breakfast: 'Pancakes with fruit, milk',
      lunch: 'Turkey wrap, potato salad, banana',
      dinner: 'Beef stew with vegetables, bread roll',
      snack: 'Cheese and crackers',
    },
  ];
  
  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-32 w-32 bg-gray-200 rounded-full mb-4 mx-auto"></div>
          <div className="h-6 bg-gray-200 rounded w-48 mb-4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-64 mb-2 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-56 mx-auto"></div>
        </div>
      </div>
    );
  }
  
  if (!student) {
    return (
      <div className="text-center py-8">
        <p className="text-lg text-gray-600">No student information available.</p>
      </div>
    );
  }
  
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('student.title')}</h1>
      
      {/* Camp information */}
      {camp && (
        <div className="bg-navy text-white rounded-lg shadow-md p-4 mb-6">
          <h2 className="text-xl font-semibold mb-1">{camp.name}</h2>
          <p className="text-sm text-gray-200">{camp.description}</p>
          <div className="flex mt-2 text-sm">
            <span className="mr-4">
              <strong>Start:</strong> {new Date(camp.start_date).toLocaleDateString()}
            </span>
            <span>
              <strong>End:</strong> {new Date(camp.end_date).toLocaleDateString()}
            </span>
          </div>
        </div>
      )}
      
      {/* Student profile card */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <div className="p-6 flex flex-col md:flex-row items-center">
          <div className="w-32 h-32 rounded-full overflow-hidden mb-4 md:mb-0 md:mr-6 flex-shrink-0">
            <img
              src={student.avatar_url || 'https://via.placeholder.com/150'}
              alt={student.full_name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{student.full_name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div className="flex items-center">
                <User size={20} className="mr-2 text-navy" />
                <div>
                  <p className="text-sm text-gray-500">{t('student.age')}</p>
                  <p>{student.age} years</p>
                </div>
              </div>
              <div className="flex items-center">
                <User size={20} className="mr-2 text-navy" />
                <div>
                  <p className="text-sm text-gray-500">{t('student.grade')}</p>
                  <p>{student.grade}</p>
                </div>
              </div>
              <div className="flex items-center">
                <Phone size={20} className="mr-2 text-burgundy" />
                <div>
                  <p className="text-sm text-gray-500">{t('student.emergencyContact')}</p>
                  <p className="font-medium">{student.emergency_contact}</p>
                </div>
              </div>
              <div className="flex items-center">
                <AlertCircle size={20} className="mr-2 text-warning" />
                <div>
                  <p className="text-sm text-gray-500">{t('student.medicalInfo')}</p>
                  <p>{student.medical_notes || 'None'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="border-t border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'details'
                  ? 'border-navy text-navy'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t('student.details')}
            </button>
            <button
              onClick={() => setActiveTab('wellness')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'wellness'
                  ? 'border-navy text-navy'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t('student.wellness')}
            </button>
            <button
              onClick={() => setActiveTab('meals')}
              className={`px-4 py-3 text-sm font-medium border-b-2 ${
                activeTab === 'meals'
                  ? 'border-navy text-navy'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t('student.mealPlan')}
            </button>
          </div>
        </div>
      </div>
      
      {/* Tab content */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden p-6">
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">
                {t('student.medicalInfo')}
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-700">{student.medical_notes || 'No medical information provided.'}</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">
                {t('student.dietaryInfo')}
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-700">{student.dietary_notes || 'No dietary restrictions.'}</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">
                {t('student.emergencyContact')}
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="font-medium">{student.emergency_contact}</p>
                <p className="text-gray-500 text-sm mt-1">Primary emergency contact</p>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'wellness' && (
          <div className="space-y-6">
            <WellnessWidget isDetailed />
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">
              Wellness History
            </h3>
            
            <div className="space-y-4">
              {wellnessReports.map((report) => (
                <div key={report.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">
                        {new Date(report.date).toLocaleDateString()}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Mood: {report.mood.charAt(0).toUpperCase() + report.mood.slice(1)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Participation: {report.participation_level.charAt(0).toUpperCase() + report.participation_level.slice(1)}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                      report.mood === 'happy' 
                        ? 'bg-success text-white' 
                        : report.mood === 'ok' 
                          ? 'bg-warning text-white' 
                          : 'bg-error text-white'
                    }`}>
                      {report.mood === 'happy' && '😊'}
                      {report.mood === 'ok' && '😐'}
                      {report.mood === 'sad' && '😔'}
                    </div>
                  </div>
                  {report.notes && (
                    <p className="mt-3 text-gray-700">{report.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'meals' && (
          <div className="space-y-6">
            <div className="flex items-center">
              <Utensils size={24} className="mr-3 text-navy" />
              <h3 className="text-lg font-medium text-gray-900">
                Weekly Meal Plan
              </h3>
            </div>
            
            <div className="bg-yellow-50 border-l-4 border-warning p-4 mb-4">
              <p className="text-warning-dark font-medium">Dietary Restrictions</p>
              <p className="text-gray-700 mt-1">{student.dietary_notes || 'No dietary restrictions.'}</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Day
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Breakfast
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lunch
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dinner
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Snack
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mealPlan.map((meal, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {meal.day}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                        {meal.breakfast}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                        {meal.lunch}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                        {meal.dinner}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                        {meal.snack}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <p className="text-sm text-gray-500 mt-4">
              * All meals are prepared with fresh ingredients and are nutritionally balanced.
              Substitutions are available for students with dietary restrictions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentInfo;