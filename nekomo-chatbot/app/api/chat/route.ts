import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { message } = body

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash'
    const model = genAI.getGenerativeModel({ model: modelName })

    const prompt = `You are Nekomo, a friendly and helpful AI chatbot assistant. Please respond to the user's message in a conversational and helpful manner. Keep your responses concise but informative.

User message: ${message}

Response:`

    const result = await model.generateContent(prompt)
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