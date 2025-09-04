# Nekomo Chatbot - Claude Documentation

## Project Overview
Simple chatbot web application with bubble chat interface powered by Google Gemini AI. Built with Next.js 15, Tailwind CSS, and shadcn/ui components.

## Tech Stack
- **Framework**: Next.js 15 with App Router and Turbopack
- **Styling**: Tailwind CSS + shadcn/ui components
- **Package Manager**: pnpm
- **AI Integration**: Google Gemini AI (@google/generative-ai)
- **TypeScript**: Full TypeScript support
- **Icons**: Lucide React

## Project Structure
```
nekomo-chatbot/
├── app/
│   ├── api/chat/route.ts      # Gemini AI API endpoint
│   ├── layout.tsx             # Root layout with metadata
│   ├── page.tsx               # Main chat page
│   └── globals.css            # Global styles
├── components/
│   ├── chat/
│   │   ├── ChatBubble.tsx     # Message bubble component
│   │   ├── ChatContainer.tsx  # Main chat interface
│   │   └── ChatInput.tsx      # Message input with send button
│   └── ui/
│       └── button.tsx         # shadcn Button component
├── lib/
│   └── utils.ts               # Utility functions (cn helper)
├── .env.local                 # Environment variables
└── package.json               # Dependencies and scripts
```

## Key Features
- **Bubble Chat UI**: User messages (right/blue), AI messages (left/gray)
- **Real-time Chat**: Instant messaging with Gemini AI
- **Responsive Design**: Mobile and desktop optimized
- **Typing Indicators**: Loading animation while AI responds
- **Auto-scroll**: Automatically scrolls to latest messages
- **Error Handling**: Graceful error handling for API failures
- **Keyboard Shortcuts**: Enter to send, Shift+Enter for new line

## Components Architecture

### ChatContainer.tsx
- Main container managing chat state
- Message history with auto-scroll
- API integration with error handling
- Typing indicator for AI responses

### ChatBubble.tsx
- Reusable message bubble with tail design
- Support for user/AI message styling
- Timestamp display
- Responsive text wrapping

### ChatInput.tsx
- Auto-resizing textarea
- Send button with loading state
- Keyboard shortcut support
- Form validation

## API Integration
- **Endpoint**: `/api/chat` (POST)
- **Model**: gemini-1.5-flash
- **Error Handling**: Comprehensive error responses
- **Security**: API key validation

## Development Commands
```bash
pnpm dev         # Start development server on port 3012
pnpm build       # Build for production
pnpm start       # Start production server on port 3012
pnpm lint        # Run ESLint
```

## Environment Setup
Create `.env.local` file:
```
GEMINI_API_KEY=your_gemini_api_key_here

# Gemini Model Selection
# Options: gemini-1.5-flash, gemini-1.5-pro
# flash = faster, cheaper | pro = higher quality, more expensive
GEMINI_MODEL=gemini-1.5-flash
```

### Model Options:
- **gemini-1.5-flash**: Fast responses, cost-effective, ideal for real-time chat
- **gemini-1.5-pro**: Higher quality responses, better reasoning, slower & more expensive

## Recent Changes
- Implemented complete chatbot interface with bubble chat design
- Added Google Gemini AI integration
- Created modular component architecture
- Set custom port 3012 for development and production
- Added responsive design with shadcn/ui styling
- Implemented typing indicators and smooth animations