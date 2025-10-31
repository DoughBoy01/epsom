import { useState, useRef } from 'react';
import { Send, Code, RefreshCcw } from 'lucide-react';
import { askQuestion } from '../ask/askService';

const AskDebug = () => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Force debug mode on
      const response = await askQuestion(question, 'en', true);
      
      if (response.error) {
        setError(response.error);
        return;
      }
      
      setResult(response);
    } catch (error) {
      console.error('Error in debug askQuestion:', error);
      setError('An error occurred while processing your request');
    } finally {
      setLoading(false);
    }
  };
  
  const resetForm = () => {
    setQuestion('');
    setResult(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Ask Us Function Debugger</h1>
        <p className="text-gray-600">Use this page to test the Ask Us Anything function and view raw response data.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="mb-4">
          <label htmlFor="question" className="block font-medium text-gray-700 mb-2">
            Test Question
          </label>
          <textarea
            ref={inputRef}
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter a question to test the Ask Us function..."
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-navy focus:border-navy min-h-[100px]"
            rows={4}
          />
        </div>
        
        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={!question.trim() || loading}
            className="px-4 py-2 bg-navy text-white rounded-md font-medium flex items-center disabled:opacity-50"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                <Send size={18} className="mr-2" />
                Send Test Question
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={resetForm}
            className="px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-md font-medium flex items-center"
          >
            <RefreshCcw size={18} className="mr-2" />
            Reset
          </button>
        </div>
      </form>
      
      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 text-red-700">
          <p className="font-medium">Error</p>
          <p>{error}</p>
        </div>
      )}
      
      {result && (
        <div className="mb-6 space-y-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h2 className="text-lg font-medium text-gray-900 mb-2 flex items-center">
              <Code size={20} className="mr-2" />
              Response
            </h2>
            
            <div className="bg-white border border-gray-300 rounded-md p-4 overflow-auto max-h-96">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap">{result.answer}</pre>
            </div>
          </div>
          
          {result.debug && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-medium text-gray-900 mb-2 flex items-center">
                <Code size={20} className="mr-2" />
                Debug Information
              </h2>
              
              <div className="mb-4">
                <h3 className="font-medium text-gray-800 mb-2">Storage Buckets</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Buckets Checked</p>
                    <p className="text-sm text-gray-600">
                      {result.debug.bucketsChecked.length > 0 ? result.debug.bucketsChecked.join(', ') : 'None'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Buckets Found</p>
                    <p className="text-sm text-gray-600">
                      {result.debug.bucketsFound.length > 0 ? result.debug.bucketsFound.join(', ') : 'None'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="font-medium text-gray-800 mb-2">Document Processing</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Files Processed</p>
                    <p className="text-sm text-gray-600">{result.debug.filesFound}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Documents Extracted</p>
                    <p className="text-sm text-gray-600">{result.debug.totalDocumentsFound}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Context Length</p>
                    <p className="text-sm text-gray-600">{result.debug.contextLength} characters</p>
                  </div>
                </div>
              </div>
              
              {result.debug.errors.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-800 mb-2">Errors</h3>
                  <div className="bg-red-50 p-3 rounded-md">
                    <ul className="list-disc pl-5 text-sm text-red-700">
                      {result.debug.errors.map((err: string, i: number) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              
              {result.debug.contextSample && (
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">Context Sample</h3>
                  <div className="bg-white border border-gray-300 rounded-md p-4 overflow-auto max-h-96">
                    <pre className="text-sm text-gray-800 whitespace-pre-wrap">{result.debug.contextSample}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AskDebug;