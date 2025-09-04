import { cn } from "@/lib/utils"

interface ChatBubbleProps {
  message: string
  isUser: boolean
  timestamp?: string
}

export function ChatBubble({ message, isUser, timestamp }: ChatBubbleProps) {
  return (
    <div className={cn(
      "flex w-full mb-4",
      isUser ? "justify-end" : "justify-start"
    )}>
      <div className={cn(
        "max-w-[80%] rounded-lg px-4 py-2 relative",
        isUser 
          ? "bg-primary text-primary-foreground rounded-br-sm" 
          : "bg-muted text-foreground rounded-bl-sm"
      )}>
        <p className="text-sm whitespace-pre-wrap break-words">{message}</p>
        {timestamp && (
          <span className="text-xs opacity-70 mt-1 block">
            {timestamp}
          </span>
        )}
        <div className={cn(
          "absolute top-0 w-0 h-0 border-8 border-transparent",
          isUser
            ? "right-0 translate-x-full border-l-primary"
            : "left-0 -translate-x-full border-r-muted"
        )} />
      </div>
    </div>
  )
}