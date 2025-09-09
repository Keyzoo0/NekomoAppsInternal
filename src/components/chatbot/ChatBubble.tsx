import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../../types/chatbot';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatBubbleProps {
  message: ChatMessage;
  onStartEdit: (messageId: string) => void;
  onSaveEdit: (messageId: string, newContent: string) => void;
  onCancelEdit: () => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ 
  message, 
  onStartEdit, 
  onSaveEdit, 
  onCancelEdit 
}) => {
  const [showCopied, setShowCopied] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { id, content, isUser, timestamp, isEditing, isEdited, editedAt, isRegenerating } = message;

  // Focus and adjust textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(editContent.length, editContent.length);
      // Auto-resize textarea
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [isEditing, editContent]);

  // Reset edit content when editing is cancelled
  useEffect(() => {
    if (!isEditing) {
      setEditContent(content);
    }
  }, [isEditing, content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSave = () => {
    const trimmedContent = editContent.trim();
    if (trimmedContent && trimmedContent !== content) {
      onSaveEdit(id, trimmedContent);
    } else {
      onCancelEdit();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancelEdit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditContent(e.target.value);
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  // Regenerating state
  if (isRegenerating) {
    return (
      <div className="flex justify-start">
        <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg px-4 py-2 rounded-bl-sm max-w-xs md:max-w-md lg:max-w-lg border border-amber-200">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" />
            </div>
            <span className="text-sm text-amber-700 font-medium animate-pulse">
              Kucing sedang mikir ulang~ 😸
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}>
      <div className="flex items-start gap-2 max-w-[80%]">
        {/* Avatar untuk bot */}
        {!isUser && (
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-lg">🐱</span>
          </div>
        )}
        
        <div 
          className={`
            px-3 py-2 md:px-4 md:py-3 rounded-2xl relative shadow-sm
            ${isUser 
              ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-br-md ml-auto' 
              : 'bg-gradient-to-br from-amber-100 to-orange-100 text-amber-900 border border-amber-200 rounded-bl-md'
            }
            ${isEditing ? 'ring-2 ring-amber-400 ring-opacity-50' : ''}
          `}
        >
          {isEditing ? (
            // Editing Mode
            <div className="space-y-2">
              <textarea
                ref={textareaRef}
                value={editContent}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                className={`
                  w-full resize-none bg-transparent border-none outline-none
                  min-h-[1.5rem] max-h-[120px] overflow-y-auto
                  placeholder:text-muted-foreground/50
                  ${isUser ? 'text-white placeholder:text-white/50' : 'text-amber-900 placeholder:text-amber-600/50'}
                `}
                placeholder="Edit pesan kucing~ 🐾"
              />
              <div className="flex items-center gap-1 justify-end">
                <button
                  onClick={onCancelEdit}
                  className="h-6 w-6 p-0 hover:bg-white/20 rounded transition-colors flex items-center justify-center"
                  title="Batal meow~ 😾"
                >
                  <svg className={`w-3 h-3 ${isUser ? 'text-white' : 'text-amber-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <button
                  onClick={handleSave}
                  className="h-6 w-6 p-0 hover:bg-white/20 rounded transition-colors flex items-center justify-center"
                  title="Simpan pesan kucing (Enter) 🐾"
                  disabled={!editContent.trim() || editContent.trim() === content}
                >
                  <svg className={`w-3 h-3 ${isUser ? 'text-white' : 'text-amber-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            // Normal Mode  
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <MarkdownRenderer content={content} isUser={isUser} />
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0 mt-0.5 flex gap-1">
                {isUser && (
                  <button
                    onClick={() => onStartEdit(id)}
                    className="p-1 hover:bg-white/20 rounded text-xs transition-colors"
                    title="Edit pesan kucing~ 🐾"
                  >
                    <svg className="w-3 h-3 text-white/80 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                )}
                <button
                  onClick={handleCopy}
                  className={`p-1 rounded text-xs transition-colors flex items-center gap-1 ${
                    isUser ? 'hover:bg-white/20' : 'hover:bg-amber-200'
                  }`}
                  title="Salin pesan"
                >
                  {showCopied ? (
                    <>
                      <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  ) : (
                    <>
                      <svg className={`w-3 h-3 ${isUser ? 'text-white/80' : 'text-amber-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
          
          {/* Timestamp and edited indicator */}
          <div className={`text-xs mt-1 md:mt-2 ${isUser ? 'text-white/70' : 'text-amber-600'}`}>
            {timestamp}
            {isEdited && editedAt && (
              <span className="ml-2 italic">
                • diedit 🐾 {editedAt}
              </span>
            )}
          </div>
        </div>

        {/* Avatar placeholder untuk user (untuk spacing) */}
        {isUser && (
          <div className="w-8 h-8 flex-shrink-0" />
        )}
      </div>
    </div>
  );
};