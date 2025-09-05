# Nekomo Chatbot - Claude Documentation

## Project Overview
Simple chatbot web application with bubble chat interface powered by Google Gemini AI. Built with Next.js 15, Tailwind CSS, and shadcn/ui components. **Fully localized in Indonesian language** with a **playful cat-themed personality** 🐱 for all user-facing text and AI responses.

## Tech Stack
- **Framework**: Next.js 15 with App Router and Turbopack
- **Styling**: Tailwind CSS v4 + shadcn/ui components (New York style)
- **Package Manager**: pnpm
- **AI Integration**: Google Gemini AI (@google/generative-ai v0.24.1)
- **TypeScript**: Full TypeScript support with strict mode
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono (Google Fonts)

## Dependencies
### Core Dependencies
- **next**: 15.5.2 (with Turbopack support)
- **react**: 19.1.0 / **react-dom**: 19.1.0
- **@google/generative-ai**: ^0.24.1
- **tailwind-merge**: ^3.3.1 (cn utility function)
- **clsx**: ^2.1.1 (conditional classes)
- **lucide-react**: ^0.542.0 (icons)
- **@radix-ui/react-slot**: ^1.2.3 (component composition)
- **class-variance-authority**: ^0.7.1 (component variants)

### Development Dependencies
- **typescript**: ^5 with strict configuration
- **tailwindcss**: ^4 with @tailwindcss/postcss
- **eslint**: ^9 with Next.js config
- **tw-animate-css**: ^1.3.8 (additional animations)

## Project Structure
```
nekomo-chatbot/
├── app/                       # Next.js App Router
│   ├── api/chat/route.ts      # Gemini AI API endpoint
│   ├── layout.tsx             # Root layout with metadata & fonts
│   ├── page.tsx               # Main chat page (renders ChatContainer)
│   ├── globals.css            # Global styles with Tailwind v4
│   └── favicon.ico            # Favicon
├── components/
│   ├── chat/                  # Chat-specific components
│   │   ├── ChatBubble.tsx     # Message bubble with tail & timestamp
│   │   ├── ChatContainer.tsx  # Main chat interface & state management
│   │   └── ChatInput.tsx      # Auto-resizing input with mobile optimizations
│   └── ui/
│       └── button.tsx         # shadcn Button component with variants
├── lib/
│   └── utils.ts               # Utility functions (cn helper for classes)
├── public/                    # Static assets
│   ├── *.svg                  # Various SVG icons
├── ss/                        # Screenshots
│   └── screencapture-*.png    # App screenshots
├── components.json            # shadcn/ui configuration
├── tsconfig.json              # TypeScript configuration
├── next.config.ts             # Next.js configuration (minimal)
├── postcss.config.mjs         # PostCSS configuration
├── eslint.config.mjs          # ESLint configuration
├── .env.local                 # Environment variables (not in repo)
├── package.json               # Dependencies and scripts
├── pnpm-lock.yaml             # Package lock file
└── README.md                  # Project documentation
```

## Key Features
- **Modern Bubble Chat UI**: User messages (right/primary), AI messages (left/muted)
- **Indonesian Localization**: Complete Indonesian language interface and AI responses
- **Cat-Themed Personality**: Playful cat personality with mandatory cat emojis in every AI response 🐱
- **Conversation Context**: AI remembers entire chat history for contextual responses
- **Real-time Chat**: Instant messaging with Gemini AI integration
- **Mobile-First Responsive**: Optimized for mobile and desktop with safe area handling
- **Typing Indicators**: Animated dots during AI response generation
- **Auto-scroll**: Smooth scrolling to latest messages
- **Error Handling**: Comprehensive error handling for API failures (in Indonesian)
- **Keyboard Shortcuts**: Enter to send, Shift+Enter for new line
- **Auto-resizing Input**: Textarea grows with content up to max height
- **Mobile Optimizations**: Touch improvements, viewport handling, iOS keyboard fixes

## Components Architecture

### ChatContainer.tsx (`components/chat/ChatContainer.tsx`)
- **Purpose**: Main container managing chat state and UI
- **State Management**: Messages array, loading state, client-side rendering
- **Chat History Integration**: Sends entire message history to API for context
- **Features**:
  - Message history with auto-scroll functionality
  - API integration with `/api/chat` endpoint (sends full messages array)
  - Typing indicator with animated dots
  - Error handling with user-friendly messages
  - Initial welcome message from "Nekomo"
- **Key Functions**:
  - `handleSendMessage()`: Sends entire messages array to maintain context
  - `scrollToBottom()`: Smooth scroll to latest message
- **Mobile Features**: Header with bot icon, responsive spacing

### ChatBubble.tsx (`components/chat/ChatBubble.tsx`)
- **Purpose**: Reusable message bubble component
- **Features**:
  - Message bubble with speech bubble tail design
  - User vs AI styling (primary vs muted colors)
  - Timestamp display with client-side rendering check
  - Responsive text wrapping and hyphenation
  - Break-word handling for long messages
- **Styling**: Uses CSS triangles for speech bubble tails
- **Responsive**: Different sizing for mobile and desktop

### ChatInput.tsx (`components/chat/ChatInput.tsx`)
- **Purpose**: Message input with advanced mobile support
- **Features**:
  - Auto-resizing textarea that grows with content
  - Mobile detection and responsive behavior
  - Send button with loading/disabled states
  - Keyboard shortcuts (Enter to send, Shift+Enter for new line)
  - iOS Safari optimizations (prevents zoom on focus)
  - Touch manipulation improvements
- **Mobile Optimizations**:
  - Safe area padding for notched devices
  - 16px font size to prevent iOS zoom
  - Touch-action manipulation for better UX
  - Max height constraints for different screen sizes

## API Integration (`app/api/chat/route.ts`) - Enhanced Architecture
- **Endpoint**: `POST /api/chat`
- **Model**: Configurable via `GEMINI_MODEL` env var (default: gemini-1.5-flash)
- **NEW: systemInstruction Implementation**: Uses Google Gemini's native systemInstruction parameter for consistent personality
- **Chat History Support**: Uses `model.startChat()` with conversation history
- **Features**:
  - **Persistent Personality**: systemInstruction ensures Nekomo cat personality in EVERY response
  - **Conversation Context**: Maintains full chat history for multi-turn conversations
  - **Message Format**: Accepts array of messages with `{id, content, isUser, timestamp}`
  - **History Conversion**: Converts frontend messages to Gemini format `{role: "user"|"model", parts: [{text}]}`
  - **Simplified Logic**: Removed conditional system prompt injection (now handled by systemInstruction)
  - Input validation (messages array required)
  - Error handling with cat-themed error messages
  - API key validation
  - Filters out initial greeting message (id: "1") from history
- **NEW Architecture**: 
  - `NEKOMO_SYSTEM_INSTRUCTION` constant with complete personality definition
  - Direct message sending without personality injection
  - Consistent cat character across all conversation turns
- **Request Format**: `{ messages: Message[] }`
- **Response Format**: `{ message: string }`
- **Error Responses**:
  - 400: Missing/invalid messages array (with cat emojis 🙀)
  - 500: Missing API key or internal errors (with cat emojis 😿)

## Styling System (`app/globals.css`)
- **Tailwind CSS v4**: Latest version with new architecture
- **Color System**: CSS custom properties with light/dark theme support
- **Design Tokens**: Comprehensive design system with semantic naming
- **Mobile Optimizations**:
  - Safe area inset handling for notched devices
  - Touch manipulation improvements
  - Overscroll behavior control
  - iOS keyboard/zoom prevention
- **Animations**: Custom bounce animation for typing indicators

## Configuration Files

### components.json (shadcn/ui)
- **Style**: "new-york" variant
- **Features**: RSC support, TSX, CSS variables
- **Base Color**: "neutral"
- **Icon Library**: Lucide React
- **Aliases**: Proper path mapping for components

### tsconfig.json
- **Target**: ES2017 with modern features
- **Strict Mode**: Full TypeScript strict checking
- **Module Resolution**: "bundler" for Next.js compatibility
- **Path Mapping**: `@/*` for clean imports

### next.config.ts
- **Configuration**: Minimal setup, relies on Next.js defaults
- **Turbopack**: Enabled for faster development builds

## Development Commands
```bash
pnpm dev         # Start development server on port 3012 with Turbopack
pnpm build       # Build for production with Turbopack
pnpm start       # Start production server on port 3012
pnpm lint        # Run ESLint with Next.js configuration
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

## Recent Implementation Details
- **Chat History Context**: Full conversation memory using Gemini `startChat()` API
- **Complete Mobile Optimization**: iOS Safari fixes, safe area handling, touch improvements
- **Modern Next.js 15**: App Router, React 19, Turbopack integration
- **Tailwind CSS v4**: Latest version with improved design tokens
- **Comprehensive Error Handling**: API validation, user-friendly error messages
- **Responsive Design**: Mobile-first approach with desktop enhancements
- **Performance Optimizations**: Client-side rendering checks, efficient re-renders
- **Accessibility**: Proper semantic HTML, focus management, keyboard navigation

## Chat Context Implementation
**Problem Solved**: Previous implementation sent only single messages without context, causing AI to "forget" previous conversation.

**Solution**: 
1. **Frontend**: `ChatContainer` now sends entire `messages` array to API
2. **Backend**: API converts message history to Gemini chat format and uses `startChat()`
3. **Context**: AI now maintains conversation memory across all messages

**Technical Details**:
- Messages converted from `{id, content, isUser, timestamp}` to `{role: "user"|"model", parts: [{text}]}`
- Initial greeting message filtered out to prevent role conflicts
- Uses `model.startChat({history})` for context-aware responses
- **Indonesian Language Integration**: AI system prompt instructs consistent Indonesian responses

## MAJOR UPDATE: systemInstruction Architecture 🚀
**Problem Solved**: Previous implementation had critical personality consistency issues where Nekomo's cat character would disappear after the first message, reverting to generic "model bahasa besar" responses.

**Root Cause**: The original code used conditional logic that only included system prompt on the FIRST message:
```javascript
// PROBLEMATIC CODE (Fixed):
const messageToSend = history.length > 0 ? lastMessage.content : promptWithInstruction
```

**Solution Implemented**: 
1. **systemInstruction Parameter**: Now uses Google Gemini's native `systemInstruction` parameter
2. **Persistent Personality**: Nekomo's cat character maintained across ALL conversation turns
3. **Simplified Architecture**: Removed complex conditional logic
4. **Enhanced Prompt**: Stronger personality definition with explicit consistency rules

**Technical Implementation**:
```javascript
// NEW: Always consistent personality
const model = genAI.getGenerativeModel({ 
  model: modelName,
  systemInstruction: {
    role: 'system',
    parts: [{text: NEKOMO_SYSTEM_INSTRUCTION}]
  }
});

// Direct message sending - personality handled automatically
const result = await chat.sendMessage(lastMessage.content);
```

**Results**: 
- ✅ Nekomo personality consistent in EVERY response
- ✅ No more "Saya adalah model bahasa besar" responses  
- ✅ Cat emojis and expressions maintained throughout conversation
- ✅ "Nekomo si kucing pintar" identity preserved across all message exchanges

## Indonesian Localization with Cat Theme Details 🐱
**Language Coverage**: Complete Indonesian localization implemented across all components:

### User Interface Text (Cat-Themed)
- **Welcome Message**: "Halo! 🐱 Saya Nekomo, asisten AI kucing Anda! Ada yang bisa saya bantu hari ini? Meow~ 😺"
- **Error Messages**: "Maaf, ada yang error nih~ 🙀 Silakan coba lagi ya!"
- **Input Placeholders**: "Tanyakan apa saja pada kucing pintar ini~ 🐱", "Ketik pesan untuk kucing AI~ 🐾"
- **Header Subtitle**: "Kucing AI yang didukung Google Gemini 🐾"
- **API Error Messages**: All API errors with cat emojis (🙀, 😿, 😾, etc.)

### AI Behavior (Nekomo Si Kucing Pintar)
- **Identity**: "Nekomo si kucing pintar" - a smart virtual cat who's proud of his intelligence
- **Core Personality**: 
  - Sangat cerdas dan bangga dengan kecerdasannya
  - Penasaran seperti kucing pada umumnya
  - Playful tapi tetap sangat membantu
  - Kadang manja, kadang independent, selalu caring
- **Cat Mannerisms**:
  - Uses "*menggaruk-garuk kepala*", "*mata berbinar*" actions
  - "meow~", "purr~", "nya~" expressions
  - Cat analogies in explanations ("seperti kucing mengejar bola benang")
- **Intelligence Pride**: "aku kucing yang pintar lho~ 😸"
- **Name Introduction**: When asked about name → "Aku Nekomo! 🐱 Kucing AI yang pintar~"
- **Emoji Requirements**: Must include cat emojis (🐱, 😺, 🐾, 😸, 😻, 🙀, 😿, 😾) in every response
- **Language**: Indonesian with enhanced cat personality expressions

# Deployment Guide 🚀

## Free Hosting Deployment Options

Nekomo Chatbot dapat dideploy gratis dan diakses oleh siapapun! Berikut adalah panduan lengkap untuk deployment.

### 🥇 Vercel (RECOMMENDED)
**Mengapa Vercel:**
- Dibuat oleh tim Next.js - zero configuration
- Free tier generous: 100GB bandwidth, 6000 build minutes
- Native support untuk API routes dan serverless functions
- Automatic HTTPS dan global CDN

**Steps:**
1. **Fork/Clone Repository** ke GitHub Anda
2. **Create Vercel Account** di [vercel.com](https://vercel.com)
3. **Import Project** dari GitHub
4. **Add Environment Variables:**
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `GEMINI_MODEL`: `gemini-1.5-flash` (recommended)
5. **Deploy** - Otomatis build dan deploy!

**Commands:**
```bash
# Install Vercel CLI (optional)
npm i -g vercel

# Deploy from command line
npm run deploy:vercel
```

### 🥈 Railway (Alternative)
**Keunggulan:**
- Developer experience setara Vercel  
- Lebih murah untuk scale up
- Scale to zero when not used

**Steps:**
1. **Create Railway Account** di [railway.app](https://railway.app)
2. **Connect GitHub Repository**
3. **Add Environment Variables** (sama seperti Vercel)
4. **Deploy** dengan one-click

### 🥉 Netlify (Backup Option)
- Good untuk static sites dengan serverless functions
- Setup serupa dengan Vercel

## Environment Variables Setup

### Required Variables:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

### Get Gemini API Key:
1. Go to [Google AI Studio](https://ai.google.dev/gemini-api/docs/api-key)
2. Create new API key
3. Copy key to your deployment platform

## Security Best Practices

### ✅ What's Already Secure:
- API key di server-side only (tidak exposed ke client)
- systemInstruction menggunakan server-side processing
- No client-side secrets di codebase

### 🔒 Additional Security (Optional):
- Add domain restrictions di Google API Console
- Enable rate limiting di platform hosting
- Monitor API usage di Google Cloud Console

## Production Checklist

### Before Deployment:
- [x] ✅ Environment variables configured
- [x] ✅ API key obtained dari Google
- [x] ✅ Repository siap di GitHub
- [x] ✅ Dependencies up-to-date

### After Deployment:
- [ ] Test basic functionality (send message)
- [ ] Test personality consistency (multiple messages)
- [ ] Test error handling
- [ ] Monitor performance dan usage

## Expected Performance

### Free Tier Limitations:
- **Vercel**: 100GB bandwidth/month (ribuan users)
- **Railway**: $5 credit/month (moderate traffic)
- **Gemini API**: Free tier 15 RPM (enough untuk personal use)

### Production Features:
- ✅ Global CDN untuk fast loading
- ✅ Automatic HTTPS
- ✅ Mobile responsive design
- ✅ Cat personality consistent
- ✅ Indonesian language support
- ✅ Error handling dengan cat emojis

## Monitoring & Maintenance

### What to Monitor:
- API usage di Google Cloud Console
- Bandwidth usage di hosting platform  
- Error rates di deployment logs
- User feedback (personality consistency)

### Maintenance:
- Update dependencies regularly
- Monitor Gemini API changes
- Test personality consistency after updates

## Custom Domain (Optional)

### Vercel:
1. Add custom domain di dashboard
2. Configure DNS records
3. Automatic SSL certificate

### Railway:
1. Add custom domain di project settings
2. Configure DNS
3. SSL automatic

## Troubleshooting

### Common Issues:
1. **API Key Error**: Check environment variables
2. **Build Failure**: Verify Next.js 15 compatibility
3. **Personality Loss**: Check systemInstruction implementation
4. **Rate Limiting**: Monitor API usage

### Support:
- Vercel: Excellent documentation dan community
- Railway: Good Discord community
- Gemini API: Google AI Developer documentation

**Bottom Line: Nekomo siap untuk deployment production! 🐱✨**