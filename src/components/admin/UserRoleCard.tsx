import { useState } from 'react';
import { User, Edit, Trash, Shield, Mail } from 'lucide-react';

interface AdminUser {
  id: string;
  email: string;
  role: string;
  lastActive: string;
}

interface UserRoleCardProps {
  user: AdminUser;
  onEdit: (user: AdminUser) => void;
  onDelete: (userId: string) => void;
}

const UserRoleCard = ({ user, onEdit, onDelete }: UserRoleCardProps) => {
  const [showConfirm, setShowConfirm] = useState(false);

  // Get role badge color
  const getRoleBadgeColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'super admin':
        return 'bg-red-100 text-red-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      case 'manager':
        return 'bg-green-100 text-green-800';
      case 'staff':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDeleteClick = () => {
    setShowConfirm(true);
  };

  const confirmDelete = () => {
    onDelete(user.id);
    setShowConfirm(false);
  };

  const cancelDelete = () => {
    setShowConfirm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-start">
          <div className="bg-gray-100 rounded-full p-3">
            <User className="h-6 w-6 text-gray-500" />
          </div>
          
          <div className="ml-4 flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-lg text-gray-900 truncate">{user.email}</h3>
                <div className="mt-1 flex items-center">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                    <Shield size={12} className="mr-1" />
                    {user.role}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-500">Last active: {user.lastActive}</p>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => onEdit(user)}
                  className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                  title="Edit user"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => window.open(`mailto:${user.email}`)}
                  className="p-1 text-green-600 hover:text-green-800 hover:bg-green-50 rounded"
                  title="Send email"
                >
                  <Mail size={18} />
                </button>
                <button 
                  onClick={handleDeleteClick}
                  className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                  title="Remove user"
                >
                  <Trash size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Confirmation dialog */}
      {showConfirm && (
        <div className="border-t border-gray-200 p-3 bg-red-50">
          <p className="text-sm text-red-700 mb-3">
            Are you sure you want to remove this user? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-2">
            <button
              onClick={cancelDelete}
              className="px-3 py-1 text-sm text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-3 py-1 text-sm text-white bg-red-600 border border-red-600 rounded-md hover:bg-red-700"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserRoleCard;