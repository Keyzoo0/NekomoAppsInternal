"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Send, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>
  isLoading: boolean
  placeholder?: string
}

export function ChatInput({ 
  onSendMessage, 
  isLoading, 
  placeholder = "Ketik pesan untuk kucing AI~ 🐾" 
}: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640)
    }
    
    handleResize() // Set initial value
    window.addEventListener('resize', handleResize)
    
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isLoading) return
    
    const messageToSend = message.trim()
    setMessage("")
    await onSendMessage(messageToSend)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 sm:gap-3 px-4 pt-3 pb-7 sm:px-6 sm:pt-4 sm:pb-8 bg-background border-t shrink-0 safe-area-inset-bottom">
      <div className="flex-1 relative">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={1}
          className={cn(
            "w-full resize-none rounded-lg border border-input bg-background",
            "px-3 py-2.5 sm:px-4 sm:py-3",
            "text-sm sm:text-base placeholder:text-muted-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "min-h-[40px] sm:min-h-[44px] max-h-28 sm:max-h-32",
            "touch-manipulation selection:bg-primary/20",
            "text-base" // Prevents zoom on iOS
          )}
          style={{
            height: "auto",
            minHeight: isMobile ? "40px" : "44px",
            maxHeight: isMobile ? "112px" : "128px",
            fontSize: "16px", // Prevents zoom on iOS Safari
          }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement
            const maxHeight = isMobile ? 112 : 128
            target.style.height = "auto"
            target.style.height = Math.min(target.scrollHeight, maxHeight) + "px"
          }}
        />
      </div>
      
      <Button
        type="submit"
        size="icon"
        disabled={!message.trim() || isLoading}
        className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 touch-manipulation"
      >
        {isLoading ? (
          <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
        ) : (
          <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        )}
      </Button>
    </form>
  )
}