"use client"

import { cn } from "@/lib/utils"

interface ChatBubbleProps {
  message: string
  isUser: boolean
  timestamp?: string
  showTimestamp?: boolean
}

export function ChatBubble({ message, isUser, timestamp, showTimestamp = true }: ChatBubbleProps) {
  return (
    <div className={cn(
      "flex w-full mb-3 sm:mb-4 px-1",
      isUser ? "justify-end" : "justify-start"
    )}>
      <div className={cn(
        "max-w-[85%] sm:max-w-[75%] md:max-w-[70%] rounded-lg px-3 py-2 sm:px-4 sm:py-2.5 relative",
        "break-words hyphens-auto",
        isUser 
          ? "bg-primary text-primary-foreground rounded-br-sm shadow-sm" 
          : "bg-muted text-foreground rounded-bl-sm shadow-sm"
      )}>
        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">{message}</p>
        {timestamp && showTimestamp && (
          <span className="text-xs opacity-60 mt-1.5 block select-none">
            {timestamp}
          </span>
        )}
        <div className={cn(
          "absolute top-2 w-0 h-0 border-[6px] sm:border-8 border-transparent",
          isUser
            ? "right-0 translate-x-full border-l-primary"
            : "left-0 -translate-x-full border-r-muted"
        )} />
      </div>
    </div>
  )
}