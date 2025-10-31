import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Send } from 'lucide-react';

const NewMessage = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation();
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  
  // Mock staff list for demo
  const staffOptions = [
    { id: 'staff-1', name: 'Swimming Instructor' },
    { id: 'staff-2', name: 'Camp Coordinator' },
    { id: 'staff-3', name: 'Art Teacher' },
    { id: 'staff-4', name: 'Sports Coach' },
    { id: 'staff-5', name: 'Camp Director' },
  ];
  
  const handleSend = async () => {
    if (!recipient || !message.trim()) return;
    
    try {
      // In a real app, send message to API
      console.log('Sending message to:', recipient);
      console.log('Message content:', message);
      
      // Close and reset form
      onClose();
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="font-medium text-lg">{t('messaging.newMessage')}</h2>
        <button 
          onClick={onClose}
          className="p-1 rounded-full hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>
      
      {/* Form */}
      <div className="flex-1 p-4">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('messaging.to')}
            </label>
            <select
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="input"
              required
            >
              <option value="">Select staff member</option>
              {staffOptions.map(staff => (
                <option key={staff.id} value={staff.id}>
                  {staff.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('messaging.message')}
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="input min-h-[200px] resize-none"
              placeholder="Type your message here..."
              required
            ></textarea>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="btn btn-outline mr-2"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSend}
            disabled={!recipient || !message.trim()}
            className="btn btn-primary flex items-center"
          >
            <Send size={18} className="mr-2" />
            {t('messaging.send')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewMessage;