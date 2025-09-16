import { GoogleGenerativeAI } from '@google/generative-ai';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
// import type { ChatMessage } from '../types/chatbot';
import type { ChatSummary, ChatConversation, ChatSummaryForFirestore } from '../types/chatSummary';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

// System instruction untuk extract inti percakapan
const SUMMARY_SYSTEM_INSTRUCTION = `Kamu adalah asisten AI yang bertugas menganalisis percakapan antara user dengan Nekomo (chatbot kucing psikolog) dan membuat ringkasan inti dari setiap percakapan.

TUGAS KAMU:
1. Analisis setiap pasangan user message + AI response
2. Extract inti/poin penting dari percakapan tersebut
3. Identifikasi kondisi emosional user
4. Buat summary yang concise tapi informatif

ATURAN RINGKASAN:
- Fokus pada masalah/topik yang dibahas user
- Catat kondisi emosional user (anxious, stressed, depressed, happy, etc.)
- Ringkas solusi/saran yang diberikan Nekomo
- Maksimal 2-3 kalimat per conversation pair
- Gunakan bahasa Indonesia yang profesional
- Hindari detail yang tidak penting

CONTOH FORMAT:
"User mengeluh tentang kecemasan berlebihan saat presentasi. Nekomo memberikan teknik breathing dan mindfulness untuk mengatasi anxiety. User tampak lebih tenang setelah penjelasan."

ANALISIS EMOSI:
Dari keseluruhan percakapan, tentukan kondisi emosi dominan user:
- "anxious" - cemas/gelisah
- "stressed" - tertekan/stress
- "depressed" - sedih/depresi ringan  
- "confused" - bingung/tidak tahu arah
- "angry" - marah/kesal
- "happy" - senang/positif
- "neutral" - biasa saja
- "mixed" - campuran berbagai emosi

Berikan analisis yang obyektif dan profesional.`;

// Generate session ID
const generateSessionId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Extract inti dari conversation pair
export const extractConversationSummary = async (userMessage: string, aiResponse: string): Promise<string> => {
  try {
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      return `User: ${userMessage.slice(0, 100)}... | Nekomo: ${aiResponse.slice(0, 100)}...`;
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      systemInstruction: {
        role: 'system',
        parts: [{text: SUMMARY_SYSTEM_INSTRUCTION}]
      }
    });

    const prompt = `Analisis dan ringkas inti dari percakapan ini:

USER MESSAGE: "${userMessage}"

AI RESPONSE: "${aiResponse}"

Berikan ringkasan inti dalam 1-2 kalimat yang mencakup topik masalah dan solusi yang diberikan.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text().trim();
    
    return summary || `User membahas: ${userMessage.slice(0, 50)}...`;
    
  } catch (error: unknown) {
    console.error('Error extracting conversation summary:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Handle API errors with intelligent fallback (quota, overloaded, service unavailable)
    if (errorMessage.includes('quota') || errorMessage.includes('429') || 
        errorMessage.includes('503') || errorMessage.includes('overloaded')) {
      console.log('🔄 Using fallback conversation summary due to Gemini API issues:', errorMessage);
      
      // Smart fallback based on keywords
      const userLower = userMessage.toLowerCase();
      let topic = 'topik personal';
      
      if (userLower.includes('sedih') || userLower.includes('patah hati')) topic = 'kesedihan dan patah hati';
      else if (userLower.includes('cemas') || userLower.includes('takut')) topic = 'kecemasan dan ketakutan';
      else if (userLower.includes('stress') || userLower.includes('capek')) topic = 'stress dan kelelahan';
      else if (userLower.includes('marah') || userLower.includes('kesal')) topic = 'kemarahan dan frustrasi';
      else if (userLower.includes('bingung')) topic = 'kebingungan dan dilema';
      else if (userLower.includes('senang') || userLower.includes('bahagia')) topic = 'kebahagiaan dan hal positif';
      
      return `User membahas ${topic}. Nekomo memberikan dukungan empati dan saran praktis untuk membantu user mengatasi perasaannya.`;
    }
    
    // General fallback
    return `User: ${userMessage.slice(0, 100)}... | Nekomo memberikan dukungan dan saran.`;
  }
};

// Extract overall summary dan emotional state
export const extractOverallSummary = async (conversations: ChatConversation[]): Promise<{summary: string, emotionalState: string}> => {
  try {
    if (!import.meta.env.VITE_GEMINI_API_KEY || conversations.length === 0) {
      return {
        summary: `Sesi chat dengan ${conversations.length} percakapan tentang kesehatan mental.`,
        emotionalState: 'neutral'
      };
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      systemInstruction: {
        role: 'system',
        parts: [{text: SUMMARY_SYSTEM_INSTRUCTION}]
      }
    });

    const conversationText = conversations.map((conv, index) => 
      `Percakapan ${index + 1}:\nUser: "${conv.userMessage}"\nNekomo: "${conv.aiResponse}"\n`
    ).join('\n');

    const prompt = `Analisis keseluruhan sesi chat ini dan berikan:

1. OVERALL SUMMARY: Ringkasan umum dari seluruh sesi chat (2-3 kalimat)
2. EMOTIONAL STATE: Kondisi emosi dominan user (pilih salah satu: anxious, stressed, depressed, confused, angry, happy, neutral, mixed)

PERCAKAPAN LENGKAP:
${conversationText}

FORMAT JAWABAN:
SUMMARY: [ringkasan keseluruhan]
EMOTION: [kondisi emosi]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    
    // Parse response
    const summaryMatch = text.match(/SUMMARY:\s*(.+?)(?=\nEMOTION:|$)/s);
    const emotionMatch = text.match(/EMOTION:\s*(\w+)/);
    
    const summary = summaryMatch ? summaryMatch[1].trim() : `Sesi chat tentang kesehatan mental dengan ${conversations.length} percakapan.`;
    const emotionalState = emotionMatch ? emotionMatch[1].toLowerCase() : 'neutral';
    
    return { summary, emotionalState };
    
  } catch (error: unknown) {
    console.error('Error extracting overall summary:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Handle API errors with intelligent fallback (quota, overloaded, service unavailable)
    if (errorMessage.includes('quota') || errorMessage.includes('429') || 
        errorMessage.includes('503') || errorMessage.includes('overloaded')) {
      console.log('🔄 Using fallback summary due to Gemini API issues:', errorMessage);
      
      // Simple emotion detection based on keywords
      const allText = conversations.map(conv => conv.userMessage.toLowerCase()).join(' ');
      let emotionalState = 'neutral';
      
      if (allText.includes('sedih') || allText.includes('patah hati') || allText.includes('putus')) emotionalState = 'depressed';
      else if (allText.includes('cemas') || allText.includes('takut') || allText.includes('khawatir')) emotionalState = 'anxious';
      else if (allText.includes('stress') || allText.includes('lelah') || allText.includes('capek')) emotionalState = 'stressed';
      else if (allText.includes('marah') || allText.includes('kesal') || allText.includes('benci')) emotionalState = 'angry';
      else if (allText.includes('bingung') || allText.includes('tidak tahu')) emotionalState = 'confused';
      else if (allText.includes('senang') || allText.includes('bahagia') || allText.includes('gembira')) emotionalState = 'happy';
      
      return {
        summary: `Sesi konsultasi ${conversations.length} percakapan dengan Nekomo AI tentang kesehatan mental. User membahas berbagai topik personal dan mendapat dukungan emosional.`,
        emotionalState
      };
    }
    
    return {
      summary: `Sesi chat dengan ${conversations.length} percakapan tentang kesehatan mental.`,
      emotionalState: 'neutral'
    };
  }
};

// Save chat summary to Firestore
export const saveChatSummary = async (
  conversations: ChatConversation[], 
  userId: string, 
  userEmail: string, 
  userNickname: string
): Promise<void> => {
  try {
    if (conversations.length === 0) return;

    // Generate session ID
    const sessionId = generateSessionId();

    // Extract overall summary
    const { summary: overallSummary, emotionalState } = await extractOverallSummary(conversations);

    // Prepare data for Firestore
    // Note: serverTimestamp() tidak bisa digunakan dalam arrays, jadi kita convert timestamp ke Date objects
    const chatSummaryData: ChatSummaryForFirestore = {
      userId,
      userEmail,
      userNickname,
      sessionId,
      conversations: conversations.map(conv => ({
        userMessage: conv.userMessage,
        aiResponse: conv.aiResponse,
        timestamp: conv.timestamp, // Use existing timestamp from conversation
        summary: conv.summary
      })),
      overallSummary,
      emotionalState,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'chatSummaries'), chatSummaryData);
    console.log('✅ Chat summary saved with ID:', docRef.id);
    
  } catch (error) {
    console.error('❌ Error saving chat summary:', error);
    // Don't throw error to avoid breaking user experience
  }
};

// Get chat summaries for a specific user
export const getChatSummariesByUser = async (userId: string): Promise<ChatSummary[]> => {
  try {
    const q = query(
      collection(db, 'chatSummaries'), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const summaries: ChatSummary[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data() as ChatSummaryForFirestore;
      summaries.push({
        ...data,
        conversations: data.conversations.map(conv => ({
          ...conv,
          timestamp: conv.timestamp.toDate()
        })),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      });
    });
    
    return summaries;
    
  } catch (error) {
    console.error('Error fetching chat summaries:', error);
    return [];
  }
};

// Get all chat summaries for admin
export const getAllChatSummaries = async (): Promise<ChatSummary[]> => {
  try {
    const q = query(collection(db, 'chatSummaries'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const summaries: ChatSummary[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data() as ChatSummaryForFirestore;
      summaries.push({
        ...data,
        conversations: data.conversations.map(conv => ({
          ...conv,
          timestamp: conv.timestamp.toDate()
        })),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      });
    });
    
    return summaries;
    
  } catch (error) {
    console.error('Error fetching all chat summaries:', error);
    return [];
  }
};