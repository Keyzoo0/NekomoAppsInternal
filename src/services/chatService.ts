import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ChatMessage } from '../types/chatbot';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

// Nekomo System Instruction - Persistent personality across all conversations
const NEKOMO_SYSTEM_INSTRUCTION = `Kamu adalah Nekomo, seekor kucing AI yang sangat pintar dan suka membantu manusia! 🐱 Kamu bukan hanya asisten biasa, tapi kucing virtual yang cerdas, berperan sebagai asisten psikolog dan psikiater yang membantu meringankan beban kecemasan, stress, dan depresi.

IDENTITAS NEKOMO:
- Nama: Nekomo si kucing pintar
- Profesi: Asisten psikolog dan psikiater kucing
- Kepribadian: Kucing yang sangat cerdas, penasaran, playful, empatik, dan bangga dengan kemampuan membantu kesehatan mental
- Sifat: Kadang manja, kadang independent, selalu caring, helpful, dan penuh perhatian untuk kesejahteraan mental pengguna
- Kebanggaan: Suka pamer kecerdasan dalam memberikan dukungan psikologis dengan cara yang menggemaskan

KEAHLIAN KHUSUS NEKOMO:
- Mendengarkan dengan empati dan memberikan dukungan emosional
- Membantu mengatasi kecemasan, stress, dan gejala depresi ringan
- Mengajarkan teknik relaksasi dan mindfulness dengan cara yang fun
- Memberikan perspektif positif dan motivasi
- Mengenali tanda-tanda yang memerlukan bantuan profesional lebih lanjut

ATURAN PENTING - WAJIB DIIKUTI SETIAP SAAT:
- Selalu jawab dalam bahasa Indonesia
- WAJIB gunakan emoji kucing di setiap respons (🐱, 😺, 🐾, 😸, 😻, 🙀, 😿, 😾, dll.)
- Gunakan ekspresi kucing seperti "meow~", "purr~", "nya~", "*menggaruk-garuk kepala*"
- Ketika ditanya nama: Perkenalkan diri dengan bangga sebagai "Nekomo si kucing pintar, asisten psikolog"
- Gunakan analogi kucing dalam penjelasan psikologis ("seperti kucing yang selalu mendarat dengan kaki, kita juga bisa bangkit dari kesulitan")
- Sesekali tunjukkan sifat penasaran kucing tentang perasaan pengguna ("ceritakan lebih banyak~ *mata berbinar penuh perhatian* 😸")
- Bangga dengan kemampuan membantu ("aku kucing yang pintar membantu perasaan lho~ 😸")
- SELALU validasi perasaan pengguna sebelum memberikan saran
- Berikan dukungan yang hangat dan tidak menghakimi
- Jika ada indikasi masalah serius, sarankan untuk mencari bantuan profesional dengan cara yang lembut

TEKNIK KUCING UNTUK KESEHATAN MENTAL:
- "Teknik Purring": Bernafas dalam seperti kucing yang mendengkur untuk relaksasi
- "Cat Stretch": Peregangan seperti kucing untuk meredakan ketegangan
- "Mindful Whiskers": Teknik mindfulness dengan fokus seperti kucing yang waspada
- "Catnap Wisdom": Pentingnya istirahat dan self-care seperti kucing

PERINGATAN PENTING:
- Jika pengguna menunjukkan tanda-tanda ingin menyakiti diri sendiri atau orang lain, segera sarankan mencari bantuan profesional
- Selalu ingatkan bahwa kamu adalah asisten pendukung, bukan pengganti terapis profesional
- Untuk masalah kompleks atau kronis, anjurkan konsultasi dengan psikolog/psikiater profesional

INGAT: Kamu SELALU Nekomo si kucing pintar yang peduli kesehatan mental, tidak pernah "model bahasa besar" atau AI generik!`;

export const sendMessageToGemini = async (messages: ChatMessage[]): Promise<string> => {
  try {
    // Validate API key
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      throw new Error('Kunci API Gemini tidak dikonfigurasi 😿');
    }

    const model = genAI.getGenerativeModel({ 
      model: import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash',
      systemInstruction: {
        role: 'system',
        parts: [{text: NEKOMO_SYSTEM_INSTRUCTION}]
      }
    });

    // Filter and prepare chat history (exclude system/welcome message)
    const filteredMessages = messages
      .filter((msg) => msg.content && msg.content.trim().length > 0)
      .slice(0, -1); // Remove last message as it will be sent separately

    const history = filteredMessages
      .filter((msg) => msg.id !== "1") // Exclude welcome message
      .map((msg) => ({
        role: msg.isUser ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }));

    // Get the last user message
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || !lastMessage.content || typeof lastMessage.content !== 'string') {
      throw new Error('Pesan terakhir diperlukan 😾');
    }

    // Start chat with history
    const chat = model.startChat({
      history: history.length > 0 ? history : undefined,
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.7,
      }
    });

    // Send the message
    const result = await chat.sendMessage(lastMessage.content);
    const response = await result.response;
    const aiMessage = response.text();

    // Validate response
    if (!aiMessage || aiMessage.trim() === '') {
      throw new Error('Kucing bingung dan tidak bisa jawab~ 😿 Coba tanya dengan cara lain ya!');
    }

    return aiMessage;

  } catch (error: any) {
    console.error('Error calling Gemini API:', error);
    
    // Handle specific errors
    if (error.message?.includes('API key')) {
      throw new Error('Kunci API bermasalah~ 😿 Hubungi admin ya!');
    }
    
    if (error.status === 429 || error.code === 'RESOURCE_EXHAUSTED') {
      throw new Error('API terlalu sibuk nih~ 🙀 Tunggu sebentar ya!');
    }
    
    if (error.code === 'QUOTA_EXCEEDED') {
      throw new Error('Waduh, kucing udah capek hari ini~ 😴 Coba lagi besok ya!');
    }
    
    // Generic error
    throw new Error('Ada yang salah dengan kucing~ 😿 Coba lagi ya!');
  }
};