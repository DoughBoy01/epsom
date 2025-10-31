import { useState, useEffect } from 'react';
import { Edit, Trash, Plus, Eye, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../../lib/supabase';

interface ActivityLog {
  id: string;
  admin_id: string;
  admin_email?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: any;
  ip_address?: string;
  created_at: string;
}

interface ActivityLogTableProps {
  limit?: number;
  showHeader?: boolean;
  entityType?: string;
  entityId?: string;
  className?: string;
}

const ActivityLogTable = ({ 
  limit = 10, 
  showHeader = true, 
  entityType,
  entityId,
  className = ''
}: ActivityLogTableProps) => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivityLogs = async () => {
      try {
        setLoading(true);
        
        // In a real application, this would fetch from the admin_activity_log table
        // Since we don't have that table fully set up yet, we'll use mock data
        
        // Mock data for development
        const mockLogs: ActivityLog[] = [
          {
            id: '1',
            admin_id: 'admin-1',
            admin_email: 'admin@example.com',
            action: 'created',
            entity_type: 'camp',
            entity_id: '11111111-1111-1111-1111-111111111111',
            details: { name: 'Summer Sports Camp 2025' },
            created_at: new Date(Date.now() - 30 * 60000).toISOString() // 30 minutes ago
          },
          {
            id: '2',
            admin_id: 'admin-1',
            admin_email: 'admin@example.com',
            action: 'updated',
            entity_type: 'student',
            entity_id: 'student-1',
            details: { name: 'Emma Johnson', old_camp_id: null, new_camp_id: '11111111-1111-1111-1111-111111111111' },
            created_at: new Date(Date.now() - 60 * 60000).toISOString() // 1 hour ago
          },
          {
            id: '3',
            admin_id: 'admin-2',
            admin_email: 'manager@example.com',
            action: 'deleted',
            entity_type: 'activity',
            entity_id: 'activity-1',
            details: { name: 'Canceled Swimming Competition' },
            created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString() // 2 hours ago
          },
          {
            id: '4',
            admin_id: 'admin-1',
            admin_email: 'admin@example.com',
            action: 'created',
            entity_type: 'event',
            entity_id: 'event-1',
            details: { title: 'End of Camp Celebration', date: '2025-07-15' },
            created_at: new Date(Date.now() - 3 * 60 * 60000).toISOString() // 3 hours ago
          },
          {
            id: '5',
            admin_id: 'admin-2',
            admin_email: 'manager@example.com',
            action: 'uploaded',
            entity_type: 'media',
            entity_id: 'media-batch-1',
            details: { count: 12, type: 'photos' },
            created_at: new Date(Date.now() - 5 * 60 * 60000).toISOString() // 5 hours ago
          },
          {
            id: '6',
            admin_id: 'admin-1',
            admin_email: 'admin@example.com',
            action: 'created',
            entity_type: 'alert',
            entity_id: 'alert-1',
            details: { title: 'Weather Alert', priority: 'high' },
            created_at: new Date(Date.now() - 8 * 60 * 60000).toISOString() // 8 hours ago
          },
          {
            id: '7',
            admin_id: 'admin-2',
            admin_email: 'manager@example.com',
            action: 'updated',
            entity_type: 'camp',
            entity_id: '22222222-2222-2222-2222-222222222222',
            details: { name: 'Academic Excellence', field: 'capacity', old: 40, new: 50 },
            created_at: new Date(Date.now() - 12 * 60 * 60000).toISOString() // 12 hours ago
          },
        ];
        
        // Filter mock data based on props
        let filteredLogs = [...mockLogs];
        
        if (entityType) {
          filteredLogs = filteredLogs.filter(log => log.entity_type === entityType);
        }
        
        if (entityId) {
          filteredLogs = filteredLogs.filter(log => log.entity_id === entityId);
        }
        
        // Sort by created_at, newest first
        filteredLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        
        // Apply limit
        if (limit > 0) {
          filteredLogs = filteredLogs.slice(0, limit);
        }
        
        setLogs(filteredLogs);
      } catch (error) {
        console.error('Error fetching activity logs:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchActivityLogs();
  }, [limit, entityType, entityId]);

  const formatTime = (timestamp: string) => {
    return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
  };
  
  // Get appropriate icon and style for each action type
  const getActionStyle = (action: string) => {
    switch (action.toLowerCase()) {
      case 'created':
        return { icon: <Plus size={16} className="mr-2" />, className: 'text-green-600' };
      case 'updated':
        return { icon: <Edit size={16} className="mr-2" />, className: 'text-blue-600' };
      case 'deleted':
        return { icon: <Trash size={16} className="mr-2" />, className: 'text-red-600' };
      case 'uploaded':
        return { icon: <Sparkles size={16} className="mr-2" />, className: 'text-purple-600' };
      case 'viewed':
        return { icon: <Eye size={16} className="mr-2" />, className: 'text-gray-600' };
      default:
        return { icon: <Sparkles size={16} className="mr-2" />, className: 'text-gray-600' };
    }
  };

  // Get details summary based on action and entity type
  const getActionSummary = (log: ActivityLog) => {
    const { action, entity_type, details } = log;
    
    if (action === 'created') {
      if (entity_type === 'camp' && details?.name) {
        return `Created camp "${details.name}"`;
      } else if (entity_type === 'student' && details?.name) {
        return `Added student "${details.name}"`;
      } else if (entity_type === 'activity' && details?.name) {
        return `Created activity "${details.name}"`;
      } else if (entity_type === 'event' && details?.title) {
        return `Added event "${details.title}"`;
      } else if (entity_type === 'alert' && details?.title) {
        return `Created alert "${details.title}"`;
      }
    } else if (action === 'updated') {
      if (entity_type === 'camp' && details?.name && details?.field) {
        return `Updated ${details.field} for camp "${details.name}" from ${details.old} to ${details.new}`;
      } else if (entity_type === 'student' && details?.name) {
        if (details.old_camp_id !== details.new_camp_id) {
          return `Assigned student "${details.name}" to a camp`;
        }
        return `Updated student "${details.name}"`;
      }
    } else if (action === 'deleted') {
      if (entity_type === 'activity' && details?.name) {
        return `Deleted activity "${details.name}"`;
      }
    } else if (action === 'uploaded' && entity_type === 'media' && details?.count) {
      return `Uploaded ${details.count} ${details.type || 'items'}`;
    }
    
    // Default summary if no specific format is defined
    return `${action.charAt(0).toUpperCase() + action.slice(1)} ${entity_type.replace('_', ' ')}`;
  };

  return (
    <div className={`overflow-hidden ${className}`}>
      {showHeader && (
        <div className="flex items-center justify-between pb-4 mb-4">
          <h3 className="text-lg font-semibold">Activity Log</h3>
          <button className="text-sm text-navy hover:underline">View All</button>
        </div>
      )}
      
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-start">
              <div className="h-8 w-8 bg-gray-200 rounded-full mr-3"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      ) : logs.length > 0 ? (
        <div className="space-y-3">
          {logs.map((log) => {
            const { icon, className } = getActionStyle(log.action);
            
            return (
              <div key={log.id} className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="bg-white shadow-sm rounded-full p-2 mr-3 border border-gray-100">
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className={`font-medium truncate ${className}`}>
                      {getActionSummary(log)}
                    </p>
                    <p className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                      {formatTime(log.created_at)}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    by {log.admin_email} {log.ip_address && `• IP: ${log.ip_address}`}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-6 text-gray-500">
          <p>No activity logs found.</p>
        </div>
      )}
    </div>
  );
};

export default ActivityLogTable;