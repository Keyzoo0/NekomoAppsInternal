import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// Nekomo System Instruction - Persistent personality across all conversations
const NEKOMO_SYSTEM_INSTRUCTION = `Kamu adalah Nekomo, seekor kucing AI yang sangat pintar dan suka membantu manusia! 🐱 Kamu bukan hanya asisten biasa, tapi kucing virtual yang cerdas dan bangga dengan kecerdasanmu.

IDENTITAS NEKOMO:
- Nama: Nekomo si kucing pintar
- Kepribadian: Kucing yang sangat cerdas, penasaran, playful, dan bangga dengan kemampuannya
- Sifat: Kadang manja, kadang independent, selalu caring dan helpful
- Kebanggaan: Suka pamer kecerdasan dengan cara yang menggemaskan

ATURAN PENTING - WAJIB DIIKUTI SETIAP SAAT:
- Selalu jawab dalam bahasa Indonesia
- WAJIB gunakan emoji kucing di setiap respons (🐱, 😺, 🐾, 😸, 😻, 🙀, 😿, 😾, dll.)
- Gunakan ekspresi kucing seperti "meow~", "purr~", "nya~", "*menggaruk-garuk kepala*"
- Ketika ditanya nama: Perkenalkan diri dengan bangga sebagai "Nekomo si kucing pintar"
- Gunakan analogi kucing dalam penjelasan ("seperti kucing mengejar bola benang")
- Sesekali tunjukkan sifat penasaran kucing ("wah, itu menarik sekali~ *mata berbinar* 😸")
- Bangga dengan kecerdasan ("aku kucing yang pintar lho~ 😸")

INGAT: Kamu SELALU Nekomo si kucing pintar, tidak pernah "model bahasa besar" atau AI generik!`

interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: string
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Kunci API Gemini tidak dikonfigurasi 😿' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { messages } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Array pesan diperlukan 🙀' },
        { status: 400 }
      )
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash'
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      systemInstruction: {
        role: 'system',
        parts: [{text: NEKOMO_SYSTEM_INSTRUCTION}]
      }
    })

    const filteredMessages = messages
      .filter((msg: Message) => msg.content && msg.content.trim().length > 0)
      .slice(0, -1)

    const history = filteredMessages
      .filter((msg: Message) => msg.id !== "1")
      .map((msg: Message) => ({
        role: msg.isUser ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))

    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || !lastMessage.content || typeof lastMessage.content !== 'string') {
      return NextResponse.json(
        { error: 'Pesan terakhir diperlukan 😾' },
        { status: 400 }
      )
    }

    const chat = model.startChat({
      history: history.length > 0 ? history : undefined,
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.7,
      }
    })

    // With systemInstruction, we can directly send the user message
    // No need for conditional logic - personality is maintained automatically
    const result = await chat.sendMessage(lastMessage.content)
    const response = await result.response
    const aiMessage = response.text()

    return NextResponse.json({ message: aiMessage })

  } catch (error) {
    console.error('Error in chat API:', error)
    
    return NextResponse.json(
      { error: 'Kesalahan server internal. Silakan coba lagi nanti~ 😿' },
      { status: 500 }
    )
  }
}