import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  isLoading, 
  placeholder = "Tanya Nekomo~ 🐱"
}) => {
  const [message, setMessage] = useState("");
  const [cooldownTime, setCooldownTime] = useState(0);
  const lastSendTimeRef = useRef<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Cooldown logic
  useEffect(() => {
    if (cooldownTime > 0) {
      const timer = setTimeout(() => {
        setCooldownTime(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading || cooldownTime > 0) return;

    // Anti-spam cooldown
    const now = Date.now();
    const timeSinceLastSend = now - lastSendTimeRef.current;
    if (timeSinceLastSend < 2000) { // 2 second cooldown
      setCooldownTime(2);
      return;
    }

    lastSendTimeRef.current = now;
    setMessage("");
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      await onSendMessage(trimmedMessage);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  const canSend = message.trim() && !isLoading && cooldownTime === 0;

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-center">
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading || cooldownTime > 0}
          className="w-full min-h-[48px] max-h-[120px] px-4 py-3 bg-white border-2 border-amber-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
          style={{ height: 'auto' }}
        />
        
        {/* Character count indicator */}
        {message.length > 800 && (
          <div className={`absolute bottom-2 right-2 text-xs font-medium ${message.length > 1000 ? 'text-red-500' : 'text-amber-600'}`}>
            {message.length}/1000
          </div>
        )}
      </div>
      
      <button
        type="submit"
        disabled={!canSend}
        className={`
          p-3 rounded-2xl transition-all duration-300 ease-out flex items-center justify-center min-w-[48px] h-[48px] font-medium relative overflow-hidden group
          ${canSend
            ? 'bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 hover:from-orange-500 hover:via-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-2xl hover:shadow-orange-500/50 transform hover:scale-110 active:scale-95 border-2 border-orange-300/50 hover:border-orange-200'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed border-2 border-gray-300'
          }
        `}
        title={cooldownTime > 0 ? `Tunggu ${cooldownTime}s` : 'Kirim pesan (Enter)'}
      >
        {/* Gradient overlay for extra glow effect */}
        {canSend && (
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        )}
        
        {isLoading ? (
          <svg className="w-5 h-5 animate-spin text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        ) : cooldownTime > 0 ? (
          <span className="text-sm font-mono text-white relative z-10">{cooldownTime}</span>
        ) : (
          <svg className="w-5 h-5 transform rotate-90 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        )}
      </button>
    </form>
  );
};