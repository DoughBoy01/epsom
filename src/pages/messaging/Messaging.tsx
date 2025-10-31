import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Send, Search } from 'lucide-react';

import MessageThread from './MessageThread';
import NewMessage from './NewMessage';
import { supabase, auth } from '../../lib/supabase';
import type { Message } from '../../lib/supabase';

const Messaging = () => {
  const { t } = useTranslation();
  const [threads, setThreads] = useState<Record<string, Message[]>>({});
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewMessage, setShowNewMessage] = useState(false);
  
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        
        const { data: session } = await auth.getSession();
        if (!session.session) return;
        
        const userId = session.session.user.id;
        
        // Fetch messages where user is sender or recipient
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        // Group messages by thread (conversation)
        const messagesByThread: Record<string, Message[]> = {};
        (data as Message[] || []).forEach(message => {
          const threadId = message.sender_id === userId 
            ? message.recipient_id 
            : message.sender_id;
          
          if (!messagesByThread[threadId]) {
            messagesByThread[threadId] = [];
          }
          
          messagesByThread[threadId].push(message);
        });
        
        // Sort threads by most recent message
        Object.keys(messagesByThread).forEach(threadId => {
          messagesByThread[threadId].sort((a, b) => 
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        });
        
        setThreads(messagesByThread);
        
        // Select first thread by default if none selected
        if (!selectedThread && Object.keys(messagesByThread).length > 0) {
          setSelectedThread(Object.keys(messagesByThread)[0]);
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMessages();
    
    // Setup real-time subscription for new messages
    const messagesSubscription = supabase
      .channel('messages_channel')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, () => {
        fetchMessages();
      })
      .subscribe();
    
    return () => {
      supabase.removeChannel(messagesSubscription);
    };
  }, [selectedThread]);

  // Mock data for development (remove when connected to Supabase)
  useEffect(() => {
    if (loading && Object.keys(threads).length === 0) {
      const mockThreads: Record<string, Message[]> = {
        'staff-1': [
          {
            id: '1',
            sender_id: 'user-1',
            recipient_id: 'staff-1',
            content: 'Hello, I wanted to check if my child is enjoying the swimming lessons?',
            is_read: true,
            created_at: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: '2',
            sender_id: 'staff-1',
            recipient_id: 'user-1',
            content: 'Hello! Yes, they are doing great with swimming. They completed two full laps today without assistance!',
            is_read: true,
            created_at: new Date(Date.now() - 85400000).toISOString(),
          },
          {
            id: '3',
            sender_id: 'user-1',
            recipient_id: 'staff-1',
            content: 'That\'s wonderful news! Thank you for letting me know.',
            is_read: true,
            created_at: new Date(Date.now() - 84400000).toISOString(),
          },
        ],
        'staff-2': [
          {
            id: '4',
            sender_id: 'staff-2',
            recipient_id: 'user-1',
            content: 'Good morning! Just letting you know we\'ll be having an outdoor activity tomorrow. Please ensure your child brings a hat and sunscreen.',
            is_read: false,
            created_at: new Date(Date.now() - 3600000).toISOString(),
          },
        ],
      };
      
      setThreads(mockThreads);
      if (!selectedThread) {
        setSelectedThread('staff-1');
      }
      setLoading(false);
    }
  }, [loading, threads, selectedThread]);
  
  // Filter threads based on search query
  const filteredThreadIds = Object.keys(threads).filter(threadId => {
    if (!searchQuery) return true;
    
    // Check if any message in thread contains search query
    return threads[threadId].some(message => 
      message.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });
  
  const handleNewMessage = () => {
    setShowNewMessage(true);
    setSelectedThread(null);
  };
  
  const handleCloseNewMessage = () => {
    setShowNewMessage(false);
    // Return to first thread if available
    if (Object.keys(threads).length > 0) {
      setSelectedThread(Object.keys(threads)[0]);
    }
  };
  
  return (
    <div className="h-[calc(100vh-180px)] animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('messaging.title')}</h1>
        <button 
          onClick={handleNewMessage}
          className="btn btn-primary flex items-center"
        >
          <MessageCircle size={18} className="mr-2" />
          {t('messaging.newMessage')}
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden h-full">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Thread list sidebar */}
          <div className="border-r border-gray-200 md:col-span-1 h-full flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder={t('messaging.searchMessages')}
                  className="input pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div className="overflow-y-auto flex-1">
              {loading ? (
                <div className="animate-pulse p-4 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : filteredThreadIds.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {filteredThreadIds.map((threadId) => {
                    const thread = threads[threadId];
                    const lastMessage = thread[thread.length - 1];
                    const unreadCount = thread.filter(m => !m.is_read && m.recipient_id === 'user-1').length;
                    
                    return (
                      <li
                        key={threadId}
                        className={`${
                          selectedThread === threadId ? 'bg-gray-100' : ''
                        }`}
                      >
                        <button
                          onClick={() => {
                            setSelectedThread(threadId);
                            setShowNewMessage(false);
                          }}
                          className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex justify-between">
                            <div className="font-medium">
                              {threadId === 'staff-1' ? 'Swimming Instructor' : 'Camp Coordinator'}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(lastMessage.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="mt-1 text-sm text-gray-600 truncate">
                            {lastMessage.content}
                          </div>
                          {unreadCount > 0 && (
                            <div className="mt-1 flex justify-end">
                              <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-burgundy rounded-full">
                                {unreadCount}
                              </span>
                            </div>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="p-6 text-center text-gray-500">
                  {searchQuery 
                    ? t('messaging.noMessages') 
                    : t('messaging.noMessages')}
                </div>
              )}
            </div>
          </div>
          
          {/* Message thread or New Message form */}
          <div className="md:col-span-2 h-full flex flex-col">
            {showNewMessage ? (
              <NewMessage onClose={handleCloseNewMessage} />
            ) : selectedThread ? (
              <MessageThread 
                messages={threads[selectedThread] || []} 
                recipientName={selectedThread === 'staff-1' ? 'Swimming Instructor' : 'Camp Coordinator'}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                {t('messaging.noMessages')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messaging;