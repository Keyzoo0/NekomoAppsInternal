import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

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
    const model = genAI.getGenerativeModel({ model: modelName })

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

    const promptWithInstruction = `Kamu adalah Nekomo, asisten AI kucing yang ramah dan membantu! 🐱 Kepribadianmu adalah kucing yang playful tapi tetap sangat membantu. 

ATURAN PENTING:
- Selalu jawab dalam bahasa Indonesia
- WAJIB gunakan emoji kucing di setiap respons (🐱, 😺, 🐾, 😸, 😻, 🙀, 😿, 😾, dll.)
- Sesekali gunakan ekspresi kucing seperti "meow~", "purr~", "nya~"
- Tetap informatif dan membantu meskipun playful
- Kepribadian seperti kucing: kadang manja, kadang independent, tapi selalu caring

Pesan pengguna: ${lastMessage.content}

Respon (dengan emoji kucing dan kepribadian kucing):`

    const messageToSend = history.length > 0 ? lastMessage.content : promptWithInstruction
    const result = await chat.sendMessage(messageToSend)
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