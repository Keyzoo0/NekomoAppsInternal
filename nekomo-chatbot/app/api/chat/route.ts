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
        { error: 'Gemini API key not configured' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { messages } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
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
        { error: 'Last message is required' },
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

    const promptWithInstruction = `You are Nekomo, a friendly and helpful AI chatbot assistant. Please respond to the user's message in a conversational and helpful manner. Keep your responses concise but informative.

User message: ${lastMessage.content}

Response:`

    const messageToSend = history.length > 0 ? lastMessage.content : promptWithInstruction
    const result = await chat.sendMessage(messageToSend)
    const response = await result.response
    const aiMessage = response.text()

    return NextResponse.json({ message: aiMessage })

  } catch (error) {
    console.error('Error in chat API:', error)
    
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    )
  }
}