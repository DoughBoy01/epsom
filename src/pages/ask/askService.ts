import { supabase } from '../../lib/supabase';

interface AskResponse {
  answer?: string;
  error?: string;
  documentsUsed?: string;
  debug?: any;
}

/**
 * Sends a question to the Supabase Edge Function for processing
 * 
 * @param question The user's question
 * @param language The language code (e.g., 'en', 'zh', 'ms')
 * @param debug Whether to enable debug mode (optional)
 * @returns The answer or error message
 */
export const askQuestion = async (question: string, language: string, debug = false): Promise<AskResponse> => {
  try {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ask-us-anything`;
    
    const headers = {
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json'
    };
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        question,
        language,
        debug
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from function:', errorText);
      throw new Error(`Error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return { 
      answer: data.answer,
      documentsUsed: data.documentsUsed,
      debug: data.debug
    };
    
  } catch (error) {
    console.error('Error in askQuestion service:', error);
    return { error: 'Failed to get an answer. Please try again later.' };
  }
};