# Nekomo Chatbot 🤖

Simple and elegant chatbot web application with bubble chat interface, powered by Google Gemini AI. Built with modern web technologies for a seamless user experience.

## ✨ Features

- 💬 **Bubble Chat Interface** - Clean and intuitive chat design
- 🤖 **AI-Powered** - Integrated with Google Gemini AI for intelligent responses  
- 📱 **Responsive Design** - Works perfectly on desktop and mobile devices
- ⚡ **Real-time Chat** - Instant messaging with typing indicators
- 🎨 **Modern UI** - Built with Tailwind CSS and shadcn/ui components
- ⌨️ **Keyboard Shortcuts** - Enter to send, Shift+Enter for new line
- 🔄 **Auto-scroll** - Automatically scrolls to the latest messages

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Styling**: Tailwind CSS + shadcn/ui
- **AI Integration**: Google Gemini AI
- **Package Manager**: pnpm
- **TypeScript**: Full TypeScript support
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm package manager
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nekomo-chatbot
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   
   # Gemini Model Selection
   # Options: gemini-1.5-flash, gemini-1.5-pro
   # flash = faster, cheaper | pro = higher quality, more expensive
   GEMINI_MODEL=gemini-1.5-flash
   ```
   
   Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
   
   **Model Options:**
   - `gemini-1.5-flash`: Fast responses, cost-effective ⚡
   - `gemini-1.5-pro`: Higher quality, better reasoning 🧠

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3012](http://localhost:3012)

## 📝 Scripts

```bash
pnpm dev         # Start development server on port 3012
pnpm build       # Build for production  
pnpm start       # Start production server on port 3012
pnpm lint        # Run ESLint
```

## 📁 Project Structure

```
nekomo-chatbot/
├── app/
│   ├── api/chat/           # API route for Gemini AI
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main chat page
│   └── globals.css         # Global styles
├── components/
│   ├── chat/              # Chat-related components
│   │   ├── ChatBubble.tsx # Message bubbles
│   │   ├── ChatContainer.tsx # Main chat interface
│   │   └── ChatInput.tsx  # Input field
│   └── ui/                # shadcn/ui components
├── lib/
│   └── utils.ts           # Utility functions
└── .env.local             # Environment variables
```

## 🎨 Customization

The chatbot is built with a modular component architecture, making it easy to customize:

- **Styling**: Modify Tailwind classes in components
- **AI Behavior**: Update prompts in `app/api/chat/route.ts`
- **UI Components**: Extend or modify components in `components/chat/`

## 🚢 Deployment

### Vercel (Recommended)
1. Push your code to a Git repository
2. Connect to [Vercel](https://vercel.com)
3. Add your `GEMINI_API_KEY` environment variable
4. Deploy!

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
