// Supabase Edge Function for "Ask Us Anything" feature

import { createClient } from 'npm:@supabase/supabase-js@2.39.7';

// Define interface for request body
interface RequestBody {
  question: string;
  language: string;
  debug?: boolean;
}

// Define interface for OpenAI response
interface OpenAIResponse {
  id: string;
  choices: Array<{
    message: {
      content: string;
    };
    finish_reason: string;
  }>;
}

// Debug information structure
interface DebugInfo {
  bucketsChecked: string[];
  bucketsFound: string[];
  filesFound: number;
  totalDocumentsFound: number;
  documentsContent: string[];
  contextLength: number;
  contextSample?: string;
  errors: string[];
}

// CORS headers for cross-origin requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Function to generate a mock response when OpenAI is not available
const generateMockResponse = (question: string, language: string, context: string): string => {
  // Simple implementation to provide some basic responses
  question = question.toLowerCase();
  
  if (question.includes("activities") || question.includes("activity")) {
    return language === "en" 
      ? "Our summer camp offers a wide range of activities including swimming, team sports (football, basketball, tennis), arts and crafts, music, drama, and outdoor adventures."
      : "Our summer camp offers various activities. Please configure the OpenAI API key for responses in other languages.";
  }
  
  if (question.includes("bring") || question.includes("pack")) {
    return language === "en"
      ? "Students should bring comfortable clothing, swimwear, sports shoes, toiletries, and any prescribed medications. Electronic devices are allowed during designated times only."
      : "Students should bring essential items. Please configure the OpenAI API key for responses in other languages.";
  }
  
  if (question.includes("diet") || question.includes("food") || question.includes("meal")) {
    return language === "en"
      ? "We accommodate all dietary requirements and restrictions. Please notify us in advance about any specific dietary needs your child has."
      : "We accommodate dietary requirements. Please configure the OpenAI API key for responses in other languages.";
  }
  
  if (question.includes("device") || question.includes("phone") || question.includes("electronic")) {
    return language === "en"
      ? "Electronic devices are limited to designated times only. This policy helps students engage fully with camp activities and socialize with peers."
      : "Electronic devices are limited to specific times. Please configure the OpenAI API key for responses in other languages.";
  }
  
  if (question.includes("safety") || question.includes("secure") || question.includes("safe")) {
    return language === "en"
      ? "Safety is our highest priority. All activities are supervised by qualified staff, and we maintain a low student-to-staff ratio. Our staff are trained in first aid and emergency procedures."
      : "Safety is our highest priority. Please configure the OpenAI API key for responses in other languages.";
  }
  
  // Default response for other questions
  return language === "en"
    ? "Thank you for your question. To provide a more accurate answer, please configure the OpenAI API key in the Supabase environment variables. For now, I can tell you that Epsom College Malaysia Summer Camp offers a variety of activities and prioritizes student safety and engagement."
    : "Thank you for your question. Please configure the OpenAI API key for detailed responses in other languages.";
};

// Helper function to check if a value is an ArrayBuffer or view
const isArrayBufferOrView = (value: any): boolean => {
  return (
    value instanceof ArrayBuffer ||
    value instanceof Uint8Array ||
    value instanceof Uint16Array ||
    value instanceof Uint32Array ||
    value instanceof Int8Array ||
    value instanceof Int16Array ||
    value instanceof Int32Array ||
    value instanceof Float32Array ||
    value instanceof Float64Array ||
    value instanceof DataView
  );
};

// Helper function to safely convert data to string
const safelyDecodeData = (data: any): string | null => {
  try {
    if (isArrayBufferOrView(data)) {
      return new TextDecoder('utf-8').decode(data);
    } else if (typeof data === 'string') {
      return data;
    } else if (data && typeof data.toString === 'function') {
      return data.toString();
    }
    return null;
  } catch (error) {
    console.error('Error decoding data:', error);
    return null;
  }
};

// Very simple token counter (approx. 4 chars per token)
const estimateTokenCount = (text: string): number => {
  return Math.ceil(text.length / 4);
};

// Helper function to prioritize and truncate context
const prioritizeAndTruncateContext = (documentsContent: string[], maxTokens = 3000): string => {
  // Sort documents by relevance (prioritize FAQ, policies, and important content)
  const prioritizedDocs = [...documentsContent].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    
    // Prioritize FAQs and policies
    const aRelevance = 
      (aLower.includes('faq') ? 3 : 0) + 
      (aLower.includes('policy') || aLower.includes('policies') ? 2 : 0) +
      (aLower.includes('activities') ? 1 : 0);
    
    const bRelevance = 
      (bLower.includes('faq') ? 3 : 0) + 
      (bLower.includes('policy') || bLower.includes('policies') ? 2 : 0) +
      (bLower.includes('activities') ? 1 : 0);
    
    return bRelevance - aRelevance; // Higher relevance first
  });
  
  // Join and truncate while respecting document boundaries
  let context = '';
  let estimatedTokens = 0;
  
  for (const doc of prioritizedDocs) {
    const docTokens = estimateTokenCount(doc);
    if (estimatedTokens + docTokens <= maxTokens) {
      context += doc + '\n\n';
      estimatedTokens += docTokens;
    } else {
      // If we can't fit the whole document, try to include a summary
      const docLines = doc.split('\n');
      const docHeader = docLines.slice(0, 3).join('\n'); // First few lines (likely title/header)
      const headerTokens = estimateTokenCount(docHeader);
      
      if (estimatedTokens + headerTokens <= maxTokens) {
        context += docHeader + '\n[Document truncated due to length]\n\n';
        estimatedTokens += headerTokens + 10; // 10 is a rough estimate for the truncation message
      }
    }
  }
  
  return context.trim();
};

// Helper function to get fallback document content
const getFallbackContent = (): string => {
  return `
    Camp Name: Epsom College Malaysia Summer Camp
    
    About Us: Epsom College in Malaysia is a prestigious British independent school that offers a world-class education in a stunning campus setting. The Summer Camp program provides a unique opportunity for students to develop new skills, make friends, and create lasting memories.
    
    Activities:
    - Swimming lessons and water sports
    - Team sports including football, basketball, and tennis
    - Arts and crafts workshops
    - Music and drama classes
    - Academic enrichment programs
    - Outdoor adventures and team-building exercises
    
    Policies:
    - All students must follow the camp's code of conduct
    - Electronic devices are limited to designated times
    - Students must attend all scheduled activities unless excused for medical reasons
    - Parents can communicate with students during designated hours
    - Safety is our highest priority, with trained staff supervising all activities
    
    FAQ:
    Q: What should my child bring to camp?
    A: Comfortable clothing, swimwear, sports shoes, toiletries, and any prescribed medications.
    
    Q: How are dietary restrictions handled?
    A: We accommodate all dietary requirements. Please notify us in advance.
    
    Q: What safety measures are in place?
    A: All activities are supervised by qualified staff, and we maintain a low student-to-staff ratio.
  `;
};

// Helper function to fetch documents from the storage bucket
const fetchDocumentsFromBucket = async (supabase, debugInfo: DebugInfo): Promise<string[]> => {
  const documentsContent: string[] = [];
  const bucketName = 'public-documents';
  
  debugInfo.bucketsChecked = [bucketName];
  
  try {
    console.log(`Fetching documents from the ${bucketName} bucket`);
    
    // List files in the bucket
    const { data: files, error: listError } = await supabase
      .storage
      .from(bucketName)
      .list();
    
    if (listError) {
      console.error(`Error listing files in ${bucketName}:`, listError);
      debugInfo.errors.push(`Error listing files in ${bucketName}: ${listError.message}`);
      return documentsContent;
    }
    
    if (!files || files.length === 0) {
      console.log(`No files found in bucket ${bucketName}`);
      debugInfo.errors.push(`No files found in bucket ${bucketName}`);
      return documentsContent;
    }
    
    console.log(`Found ${files.length} files in bucket ${bucketName}`);
    debugInfo.bucketsFound.push(bucketName);
    
    // Process each file in the bucket
    for (const file of files) {
      if (file.name.endsWith('.txt') || 
          file.name.endsWith('.md') || 
          file.name.endsWith('.json') || 
          file.name.endsWith('.csv')) {
        try {
          console.log(`Downloading file: ${bucketName}/${file.name}`);
          
          const { data, error } = await supabase
            .storage
            .from(bucketName)
            .download(file.name);
          
          if (error) {
            console.error(`Error downloading ${file.name}:`, error);
            debugInfo.errors.push(`Error downloading ${file.name}: ${error.message}`);
            continue;
          }
          
          if (!data) {
            console.error(`No data returned for ${file.name}`);
            debugInfo.errors.push(`No data returned for ${file.name}`);
            continue;
          }
          
          const content = safelyDecodeData(data);
          if (content) {
            console.log(`Successfully processed file: ${file.name} (${content.length} chars)`);
            debugInfo.filesFound++;
            documentsContent.push(`Document: ${file.name}\n${content}`);
          }
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          debugInfo.errors.push(`Error processing file ${file.name}: ${error.message}`);
        }
      }
    }
  } catch (error) {
    console.error(`Error accessing ${bucketName} bucket:`, error);
    debugInfo.errors.push(`Error accessing ${bucketName} bucket: ${error.message}`);
  }
  
  debugInfo.totalDocumentsFound = documentsContent.length;
  return documentsContent;
};

// Main function to handle requests
Deno.serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Only accept POST requests
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Initialize debug info object
    const debugInfo: DebugInfo = {
      bucketsChecked: [],
      bucketsFound: [],
      filesFound: 0,
      totalDocumentsFound: 0,
      documentsContent: [],
      contextLength: 0,
      errors: []
    };

    // Parse request body
    const requestData: RequestBody = await req.json();
    const { question, language, debug } = requestData;

    if (!question) {
      return new Response(JSON.stringify({ error: "Question is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const isDebugMode = debug === true || question.toLowerCase().includes('debug');
    console.log(`Processing question in ${language || 'en'}: "${question}" (Debug mode: ${isDebugMode})`);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase environment variables');
      return new Response(JSON.stringify({ 
        error: "Supabase configuration missing",
        debug: isDebugMode ? debugInfo : undefined
      }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch documents directly from the 'public-documents' bucket
    console.log('Fetching documents from the public-documents bucket');
    const documentsContent = await fetchDocumentsFromBucket(supabase, debugInfo);
    
    console.log(`Successfully processed ${documentsContent.length} document(s)`);
    debugInfo.totalDocumentsFound = documentsContent.length;

    // If no documents found, use a default context
    if (documentsContent.length === 0) {
      console.log('No documents found, using default context');
      documentsContent.push(getFallbackContent());
      debugInfo.errors.push('No documents found in any bucket, using default content');
    }

    // Prioritize and truncate context to avoid token limits
    const prioritizedContext = prioritizeAndTruncateContext(documentsContent);
    console.log(`Total context length after prioritization: ${prioritizedContext.length} characters, approximately ${estimateTokenCount(prioritizedContext)} tokens`);
    
    debugInfo.contextLength = prioritizedContext.length;
    if (prioritizedContext.length > 0) {
      // Only include a sample in debug mode to avoid massive responses
      if (isDebugMode) {
        debugInfo.contextSample = prioritizedContext.substring(0, 500) + '... (truncated)';
      }
    }

    // If debug mode is enabled, return debug information
    if (isDebugMode) {
      return new Response(JSON.stringify({
        answer: "DEBUG MODE ACTIVATED. Here's information about document retrieval:\n\n" +
                `Buckets checked (${debugInfo.bucketsChecked.length}): ${debugInfo.bucketsChecked.join(', ')}\n\n` +
                `Buckets found (${debugInfo.bucketsFound.length}): ${debugInfo.bucketsFound.join(', ')}\n\n` +
                `Files processed: ${debugInfo.filesFound}\n\n` +
                `Documents extracted: ${debugInfo.totalDocumentsFound}\n\n` +
                `Context length: ${debugInfo.contextLength} characters\n\n` +
                `Errors (${debugInfo.errors.length}): ${debugInfo.errors.length > 0 ? '\n- ' + debugInfo.errors.join('\n- ') : 'None'}\n\n` +
                (debugInfo.contextSample ? `Context sample:\n${debugInfo.contextSample}` : 'No context available'),
        debug: debugInfo
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get OpenAI API key from environment variables
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    
    // If OpenAI API key is not available, use the mock response generator
    if (!openaiApiKey) {
      console.log("OpenAI API key not configured. Using mock response generator.");
      const mockAnswer = generateMockResponse(question, language, prioritizedContext);
      
      return new Response(JSON.stringify({ 
        answer: mockAnswer,
        note: "This is a simulated response. For more accurate answers, please configure the OpenAI API key.",
        debug: isDebugMode ? debugInfo : undefined
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("OpenAI API key found. Using OpenAI API to generate response.");

    // Build the system prompt
    const systemPrompt = `
      You are a helpful assistant for the Epsom College Malaysia Summer Camp. 
      Your task is to answer questions from parents about the camp, its activities, policies, and other related inquiries.
      
      Use the following information from our camp documents to inform your answers. Pay special attention to any FAQ sections, policy information, and activity descriptions:
      
      ${prioritizedContext}
      
      If you don't have enough information to answer a question accurately, acknowledge this and provide general information that might be helpful.
      
      Be friendly, helpful, and concise. Always maintain a professional tone suitable for communication with parents.
      
      The user will ask in ${language} language. Respond in the SAME LANGUAGE as the question.
    `;

    console.log("Sending request to OpenAI API");
    // Call OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question }
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      console.error('Response status:', response.status);
      console.error('Response headers:', Object.fromEntries(response.headers.entries()));
      
      // If OpenAI API fails, fall back to mock response
      const mockAnswer = generateMockResponse(question, language, prioritizedContext);
      
      return new Response(JSON.stringify({ 
        answer: mockAnswer,
        note: "This is a simulated response due to an OpenAI API error.",
        debug: isDebugMode ? debugInfo : undefined
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const openaiData = await response.json() as OpenAIResponse;
    console.log("Received response from OpenAI API");
    
    if (!openaiData.choices || openaiData.choices.length === 0) {
      console.error('OpenAI API returned empty choices array:', openaiData);
      const mockAnswer = generateMockResponse(question, language, prioritizedContext);
      return new Response(JSON.stringify({ 
        answer: mockAnswer,
        note: "OpenAI returned an invalid response format.",
        debug: isDebugMode ? debugInfo : undefined
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    
    const answer = openaiData.choices[0]?.message.content || "Sorry, I couldn't generate an answer.";
    console.log(`Answer generated (${answer.length} characters)`);

    // Return the answer
    return new Response(JSON.stringify({ 
      answer,
      documentsUsed: documentSummary(debugInfo), 
      debug: isDebugMode ? debugInfo : undefined
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error) {
    console.error('Error in ask-us-anything function:', error);
    
    return new Response(JSON.stringify({ error: "An unexpected error occurred", details: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});

// Helper function to create a summary of documents used
function documentSummary(debugInfo: DebugInfo): string {
  if (debugInfo.totalDocumentsFound === 0) {
    return "No documents were found in the storage buckets. Using default information.";
  }
  
  return `Based on ${debugInfo.totalDocumentsFound} documents from ${debugInfo.bucketsFound.length} storage bucket(s).`;
}