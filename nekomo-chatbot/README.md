# Nekomo Chatbot 🤖

Simple and elegant chatbot web application with bubble chat interface, powered by Google Gemini AI. Built with modern web technologies for a seamless user experience across all devices.

## ✨ Features

- 💬 **Modern Bubble Chat Interface** - Clean and intuitive chat design with speech bubble tails
- 🤖 **AI-Powered** - Integrated with Google Gemini AI for intelligent responses  
- 📱 **Mobile-First Responsive** - Optimized for mobile and desktop with iOS Safari fixes
- ⚡ **Real-time Chat** - Instant messaging with animated typing indicators
- 🎨 **Modern UI** - Built with Tailwind CSS v4 and shadcn/ui components (New York style)
- ⌨️ **Keyboard Shortcuts** - Enter to send, Shift+Enter for new line
- 🔄 **Auto-scroll** - Automatically scrolls to the latest messages
- 📏 **Auto-resizing Input** - Textarea grows with content up to max height
- 🛡️ **Error Handling** - Comprehensive error handling with user-friendly messages
- 🌗 **Dark Mode Support** - Built-in light and dark theme support
- 🔧 **Mobile Optimizations** - Safe area handling, touch improvements, zoom prevention

## 🛠️ Tech Stack

- **Frontend**: Next.js 15.5.2 with App Router & Turbopack
- **UI Framework**: React 19.1.0 with TypeScript 5
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **AI Integration**: Google Gemini AI (v0.24.1)
- **Package Manager**: pnpm
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** (recommended: Node.js 20+)
- **pnpm** package manager
- **Google Gemini API key** ([Get one here](https://makersuite.google.com/app/apikey))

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
   
   # Gemini Model Selection (optional)
   # Options: gemini-1.5-flash (default), gemini-1.5-pro
   # flash = faster, cheaper | pro = higher quality, more expensive
   GEMINI_MODEL=gemini-1.5-flash
   ```
   
   **Model Options:**
   - `gemini-1.5-flash`: Fast responses, cost-effective, ideal for real-time chat ⚡
   - `gemini-1.5-pro`: Higher quality responses, better reasoning, slower & more expensive 🧠

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3012](http://localhost:3012)

## 📝 Scripts

```bash
pnpm dev         # Start development server on port 3012 (with Turbopack)
pnpm build       # Build for production (with Turbopack)
pnpm start       # Start production server on port 3012
pnpm lint        # Run ESLint with Next.js configuration
```

## 📁 Project Structure

```
nekomo-chatbot/
├── app/                       # Next.js App Router
│   ├── api/chat/route.ts      # Gemini AI API endpoint
│   ├── layout.tsx             # Root layout with fonts & metadata
│   ├── page.tsx               # Main chat page
│   ├── globals.css            # Global styles with Tailwind v4
│   └── favicon.ico            # App favicon
├── components/
│   ├── chat/                  # Chat-specific components
│   │   ├── ChatContainer.tsx  # Main chat interface & state
│   │   ├── ChatBubble.tsx     # Message bubble with timestamp
│   │   └── ChatInput.tsx      # Auto-resizing input field
│   └── ui/
│       └── button.tsx         # shadcn Button component
├── lib/
│   └── utils.ts               # Utility functions (cn helper)
├── public/                    # Static assets
│   └── *.svg                  # Various SVG icons
├── ss/                        # Screenshots
├── components.json            # shadcn/ui configuration
├── tsconfig.json              # TypeScript configuration
├── next.config.ts             # Next.js configuration
├── .env.local                 # Environment variables (create this)
└── package.json               # Dependencies and scripts
```

## 🎨 Component Architecture

### ChatContainer.tsx
**Main chat interface managing state and interactions**
- Message history with smooth auto-scroll
- API integration with error handling
- Typing indicators with animated dots
- Client-side rendering optimizations
- Initial welcome message from Nekomo

### ChatBubble.tsx
**Reusable message bubble component**
- Speech bubble design with CSS triangles
- User messages (right, primary color) vs AI messages (left, muted)
- Timestamp display with client-side checks
- Responsive text wrapping and word breaking
- Mobile and desktop size variations

### ChatInput.tsx
**Advanced input field with mobile optimizations**
- Auto-resizing textarea (grows with content)
- Mobile detection and responsive behavior
- iOS Safari fixes (prevents zoom on focus)
- Safe area padding for notched devices
- Send button with loading states
- Touch action improvements

## 🔌 API Integration

### Endpoint: `POST /api/chat`
- **Input**: `{ message: string }`
- **Output**: `{ message: string }` or `{ error: string }`
- **Model**: Configurable via `GEMINI_MODEL` environment variable
- **Features**:
  - Input validation and sanitization
  - Comprehensive error handling
  - Custom "Nekomo" AI personality
  - API key validation

### Error Handling
- **400**: Missing or invalid message
- **500**: Missing API key or internal server errors
- User-friendly error messages displayed in chat

## 🎨 Styling & Theming

### Tailwind CSS v4
- Latest Tailwind architecture with CSS custom properties
- Comprehensive design token system
- Built-in light/dark theme support
- Mobile-first responsive design

### Mobile Optimizations
- Safe area inset handling for notched devices
- Touch action manipulation for better UX
- Overscroll behavior control
- iOS keyboard zoom prevention (16px font size minimum)
- Smooth scrolling with momentum

### shadcn/ui Integration
- "New York" design variant
- CSS variables for easy theming
- Accessible components with proper focus management
- Consistent spacing and typography scale

## 🚢 Deployment

### Vercel (Recommended)
1. Push your code to a Git repository (GitHub, GitLab, Bitbucket)
2. Connect to [Vercel](https://vercel.com)
3. Add your `GEMINI_API_KEY` environment variable in project settings
4. Add `GEMINI_MODEL` if you want to use a different model
5. Deploy!

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- **Netlify** - Add build command: `pnpm build` and publish directory: `.next`
- **Railway** - Automatic deployment with environment variables
- **DigitalOcean App Platform** - Docker or buildpack deployment
- **AWS Amplify** - Connect repository and set build settings
- **Render** - Deploy with Node.js environment

### Docker Deployment
```dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package*.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

EXPOSE 3012
CMD ["pnpm", "start"]
```

## 🔧 Customization

### Styling
- Modify Tailwind classes in components for visual changes
- Update color scheme in `app/globals.css`
- Customize component variants in `components/ui/`

### AI Behavior
- Update the system prompt in `app/api/chat/route.ts`
- Change the AI personality or response style
- Add conversation memory or context handling

### Features
- Add message history persistence
- Implement user authentication
- Add file upload support
- Create custom chat commands

## 🧪 Development Tips

### Hot Reload
The development server uses Turbopack for fast hot reloading of changes.

### TypeScript
Full TypeScript support with strict mode enabled. All components are properly typed.

### Mobile Testing
Test on actual devices or use browser dev tools device simulation:
- iOS Safari (test zoom prevention and safe areas)
- Chrome Mobile (test touch interactions)
- Various screen sizes and orientations

### Environment Variables
- Never commit `.env.local` to version control
- Use different API keys for development and production
- Consider rate limiting for production deployments

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit with descriptive messages: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Code Style
- Follow existing TypeScript and React patterns
- Use the established component structure
- Maintain mobile-first responsive design
- Test across different devices and browsers

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **Google Gemini AI** for powering the intelligent responses
- **Vercel** for the excellent Next.js framework and deployment platform
- **shadcn/ui** for the beautiful and accessible component library
- **Tailwind CSS** for the utility-first CSS framework
- **Lucide** for the clean and consistent icon set