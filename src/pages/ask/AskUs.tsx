import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, Send, MessageSquare, ArrowLeft, Loader2, Info } from 'lucide-react';

import { askQuestion } from './askService';

// Define types for our question/answer interface
interface QAPair {
  question: string;
  answer: string;
  documentsUsed?: string;
  timestamp: string;
}

const AskUs = () => {
  const { t, i18n } = useTranslation();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentQA, setCurrentQA] = useState<QAPair | null>(null);
  const [recentQuestions, setRecentQuestions] = useState<QAPair[]>([]);
  const [showingAnswer, setShowingAnswer] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  // Suggested questions based on common camp inquiries (available in all languages via i18n)
  const suggestedQuestions = [
    t('What activities are available at the summer camp?'),
    t('What should my child bring to camp?'),
    t('How do you handle dietary restrictions?'),
    t('What is your policy on electronic devices?'),
    t('What safety measures are in place?')
  ];

  useEffect(() => {
    // Load recent questions from local storage
    const savedQuestions = localStorage.getItem('recentQuestions');
    if (savedQuestions) {
      try {
        const parsed = JSON.parse(savedQuestions) as QAPair[];
        setRecentQuestions(parsed.slice(0, 5)); // Show up to 5 recent questions
      } catch (e) {
        console.error('Failed to parse saved questions:', e);
      }
    }
  }, []);

  // Save recent questions to local storage whenever they change
  useEffect(() => {
    if (recentQuestions.length > 0) {
      localStorage.setItem('recentQuestions', JSON.stringify(recentQuestions));
    }
  }, [recentQuestions]);

  // Scroll to the answer when it's available
  useEffect(() => {
    if (showingAnswer && answerRef.current) {
      answerRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [showingAnswer]);

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      setShowingAnswer(true);
      
      // Get the current language for the request
      const currentLanguage = i18n.language || 'en';
      
      // Call the edge function to get an answer
      const response = await askQuestion(question, currentLanguage);
      
      if (response.error) {
        setError(response.error);
        return;
      }
      
      const newQA: QAPair = {
        question,
        answer: response.answer || t('ask.noAnswer'),
        documentsUsed: response.documentsUsed,
        timestamp: new Date().toISOString()
      };
      
      // Update current QA pair
      setCurrentQA(newQA);
      
      // Add to recent questions (if not already present)
      if (!recentQuestions.some(qa => qa.question === question)) {
        setRecentQuestions(prev => [newQA, ...prev].slice(0, 5));
      }
      
    } catch (error) {
      console.error('Error asking question:', error);
      setError(t('ask.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestedQuestion = (q: string) => {
    setQuestion(q);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleAskAnother = () => {
    setQuestion('');
    setCurrentQA(null);
    setShowingAnswer(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('ask.title')}</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        {!showingAnswer ? (
          <div>
            <div className="mb-6 flex items-center">
              <HelpCircle size={24} className="text-navy mr-2" />
              <p className="text-gray-700">
                {t('ask.askInAnyLanguage', 'Ask in any language')}
              </p>
            </div>
            
            <form onSubmit={handleQuestionSubmit} className="mb-6">
              <div className="relative">
                <textarea
                  ref={inputRef}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t('ask.placeholder')}
                  className="w-full p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-navy focus:border-navy min-h-[100px]"
                  rows={4}
                />
                <button
                  type="submit"
                  disabled={!question.trim() || loading}
                  className="absolute bottom-3 right-3 bg-navy text-white p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
            
            {/* Suggested Questions */}
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">{t('ask.suggestedQuestions')}</h3>
              <div className="space-y-2">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestedQuestion(q)}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 flex items-start"
                  >
                    <MessageSquare size={18} className="text-navy mr-2 mt-0.5 flex-shrink-0" />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Recent Questions */}
            {recentQuestions.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">{t('ask.recentQuestions')}</h3>
                <div className="space-y-2">
                  {recentQuestions.map((qa, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestedQuestion(qa.question)}
                      className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 flex items-start"
                    >
                      <MessageSquare size={18} className="text-navy mr-2 mt-0.5 flex-shrink-0" />
                      <span>{qa.question}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* DEBUG tip */}
            <div className="mt-8 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <Info size={18} className="text-yellow-500 mr-2 flex-shrink-0" />
                <p className="text-sm text-yellow-700">
                  Tip: Type "debug" in your question to see information about the knowledge base access.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div ref={answerRef}>
            <button
              onClick={handleAskAnother}
              className="flex items-center text-navy mb-4 font-medium"
            >
              <ArrowLeft size={18} className="mr-1" />
              {t('ask.askAnother')}
            </button>
            
            <div className="mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Your Question:</h3>
                <p className="text-gray-700">{currentQA?.question || question}</p>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="font-medium mb-4">Answer:</h3>
              
              {loading ? (
                <div className="text-center py-8">
                  <Loader2 size={32} className="animate-spin mx-auto text-navy mb-4" />
                  <p className="text-gray-600">{t('ask.loadingAnswer')}</p>
                  <p className="text-sm text-gray-500 mt-2">{t('ask.searchDocuments')}</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 text-red-700">
                  <p>{error}</p>
                </div>
              ) : (
                <div className="prose max-w-none">
                  {currentQA?.answer.split('\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-4 last:mb-0">{paragraph}</p>
                  ))}
                  
                  {/* Show document usage info if available */}
                  {currentQA?.documentsUsed && (
                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-500 flex items-center">
                        <Info size={14} className="inline mr-2" />
                        {currentQA.documentsUsed}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <button
              onClick={handleAskAnother}
              className="w-full py-3 bg-navy text-white rounded-lg font-medium hover:bg-navy-dark transition-colors"
            >
              {t('ask.askAnother')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AskUs;