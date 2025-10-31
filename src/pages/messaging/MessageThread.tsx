import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { format } from 'date-fns';

import type { Message } from '../../lib/supabase';
import { supabase, auth } from '../../lib/supabase';

interface MessageThreadProps {
  messages: Message[];
  recipientName: string;
}

const MessageThread = ({ messages, recipientName }: MessageThreadProps) => {
  const { t } = useTranslation();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [userId, setUserId] = useState<string | null>(null);
  
  useEffect(() => {
    // Scroll to bottom of messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Get current user ID
    const getUserId = async () => {
      const { data } = await auth.getSession();
      if (data.session) {
        setUserId(data.session.user.id);
      } else {
        // For mock data
        setUserId('user-1');
      }
    };
    
    getUserId();
  }, [messages]);
  
  const formatMessageTime = (timestamp: string) => {
    return format(new Date(timestamp), 'h:mm a');
  };
  
  const formatMessageDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return t('common.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('activities.yesterday');
    } else {
      return format(date, 'MMMM d, yyyy');
    }
  };
  
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    
    try {
      // In a real app, send message to API
      console.log('Sending message:', newMessage);
      
      // For demo purposes, mock sending a message
      const recipientId = messages[0].sender_id === 'user-1' 
        ? messages[0].recipient_id 
        : messages[0].sender_id;
      
      // Add message to UI immediately for better UX
      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        sender_id: userId || 'user-1',
        recipient_id: recipientId,
        content: newMessage,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      
      // In a real app, this would be updated in the messages state
      messages.push(optimisticMessage);
      
      // Clear input
      setNewMessage('');
      
      // Scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      
      // In a real app, send to Supabase
      // const { error } = await supabase
      //   .from('messages')
      //   .insert([
      //     {
      //       sender_id: userId,
      //       recipient_id: recipientId,
      //       content: newMessage,
      //     }
      //   ]);
      
      // if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-medium text-lg">{recipientName}</h2>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => {
          const isCurrentUser = message.sender_id === userId || message.sender_id === 'user-1';
          const showDate = index === 0 || 
            formatMessageDate(message.created_at) !== formatMessageDate(messages[index - 1].created_at);
          
          return (
            <div key={message.id}>
              {showDate && (
                <div className="flex justify-center my-4">
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                    {formatMessageDate(message.created_at)}
                  </span>
                </div>
              )}
              
              <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    isCurrentUser 
                      ? 'bg-navy text-white rounded-br-none' 
                      : 'bg-gray-100 text-gray-800 rounded-bl-none'
                  }`}
                >
                  <p className="break-words">{message.content}</p>
                  <p className={`text-xs mt-1 ${isCurrentUser ? 'text-navy-100' : 'text-gray-500'}`}>
                    {formatMessageTime(message.created_at)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Message input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t('messaging.message')}
            className="input flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          <button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className="ml-2 p-2 bg-navy text-white rounded-full disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageThread;