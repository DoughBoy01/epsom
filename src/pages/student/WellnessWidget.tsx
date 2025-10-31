import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart } from 'lucide-react';
import { useStudentStore } from '../../stores/studentStore';
import { supabase } from '../../lib/supabase';
import type { WellnessReport } from '../../lib/supabase';

interface WellnessWidgetProps {
  isDetailed?: boolean;
}

const WellnessWidget = ({ isDetailed = false }: WellnessWidgetProps) => {
  const { t } = useTranslation();
  const { student, fetchStudentData } = useStudentStore();
  const [wellnessReport, setWellnessReport] = useState<WellnessReport | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Fetch student data if not already loaded
    if (!student) {
      fetchStudentData();
    }
  }, [student, fetchStudentData]);
  
  useEffect(() => {
    const fetchWellnessData = async () => {
      if (!student?.id) return;

      try {
        setLoading(true);
        // Get the latest wellness report for this student
        const { data, error } = await supabase
          .from('wellness_reports')
          .select('*')
          .eq('student_id', student.id)
          .order('date', { ascending: false })
          .limit(1);

        if (error) {
          console.error('Error fetching wellness data:', error);
          return;
        }

        if (data && data.length > 0) {
          setWellnessReport(data[0] as WellnessReport);
        }
      } catch (error) {
        console.error('Error in wellness data fetch:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWellnessData();
  }, [student]);

  // Default wellness data if no report from database
  const defaultWellnessData = {
    mood: 'Good',
    participation_level: 'High',
    sleep: '7.5 hours',
    energy: 'High'
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden ${
      isDetailed ? '' : 'shadow-md'
    }`}>
      <div className="bg-gradient-to-r from-success to-success-light text-white p-4 flex justify-between items-start">
        <div className="flex items-center">
          <Heart className="mr-2" size={20} />
          <div>
            <h3 className="font-medium">
              {student && student.name ? `${student.name}'s ${t('student.wellness')}` : 
               student && student.full_name ? `${student.full_name}'s ${t('student.wellness')}` : 
               t('student.wellness')}
            </h3>
          </div>
        </div>
        <p className="text-sm text-success-100">
          Today's wellness report
        </p>
      </div>
      
      <div className="p-4">
        {loading || !student ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-500">Mood</p>
                <p className="font-medium">{wellnessReport?.mood || defaultWellnessData.mood}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-500">Participation</p>
                <p className="font-medium">{wellnessReport?.participation_level || defaultWellnessData.participation_level}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-500">Sleep</p>
                <p className="font-medium">{defaultWellnessData.sleep}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-500">Energy Level</p>
                <p className="font-medium">{defaultWellnessData.energy}</p>
              </div>
            </div>
            
            {(isDetailed || wellnessReport?.notes) && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Notes</h4>
                <p className="text-gray-700">
                  {wellnessReport?.notes || 
                   (student?.name || student?.full_name) + 
                   " participated well in today's activities and maintained a positive attitude throughout the day."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WellnessWidget;