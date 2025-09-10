import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../../types/chatbot';
import type { ChatConversation } from '../../types/chatSummary';
import { ChatBubble } from './ChatBubble';
import { ChatInput } from './ChatInput';
import { ToastProvider, useToast } from './ToastNotification';
import { sendMessageToGemini } from '../../services/chatService';
import { extractConversationSummary, saveChatSummary } from '../../services/chatSummaryService';
import { useAuth } from '../../contexts/AuthContext';

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatbotModalContent: React.FC<ChatbotModalProps> = ({ isOpen, onClose }) => {
  const { showToast } = useToast();
  const { currentUser, userData } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      content: "Halo! 🐱 Saya Nekomo, asisten AI kucing Anda! Ada yang bisa saya bantu hari ini? Meow~ 😺",
      isUser: false,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevEditStatesRef = useRef<{[key: string]: boolean}>({});
  const prevMessageCountRef = useRef(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };


  useEffect(() => {
    if (!isOpen) return;
    
    // Track edit states untuk prevent scroll pada edit state changes
    const currentEditStates = messages.reduce((acc, msg) => {
      acc[msg.id] = msg.isEditing || false;
      return acc;
    }, {} as {[key: string]: boolean});
    
    const prevEditStates = prevEditStatesRef.current;
    const editStatesChanged = JSON.stringify(prevEditStates) !== JSON.stringify(currentEditStates);
    const hasEditingMessage = messages.some(msg => msg.isEditing);
    const messageCountChanged = messages.length !== prevMessageCountRef.current;
    
    // Scroll if: No message is currently being edited AND (New message added OR this is not just an edit state change)
    if (!hasEditingMessage && (messageCountChanged || !editStatesChanged)) {
      scrollToBottom();
    }
    
    // Update previous states
    prevEditStatesRef.current = currentEditStates;
    prevMessageCountRef.current = messages.length;
  }, [messages, isOpen]);

  const handleStartEdit = (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, isEditing: true }
        : { ...msg, isEditing: false }
    ));
  };

  const handleSaveEdit = async (messageId: string, newContent: string) => {
    const trimmedContent = newContent.trim();
    if (!trimmedContent) return;

    const originalMessage = messages.find(msg => msg.id === messageId);
    if (!originalMessage || originalMessage.content === trimmedContent) {
      handleCancelEdit();
      return;
    }

    // ChatGPT-style: Truncate conversation at edit point (conversation branching)
    const editedIndex = messages.findIndex(msg => msg.id === messageId);
    const truncatedMessages = messages.slice(0, editedIndex + 1).map(msg => 
      msg.id === messageId 
        ? { 
            ...msg, 
            content: trimmedContent, 
            isEditing: false, 
            isEdited: true, 
            editedAt: new Date().toLocaleTimeString() 
          }
        : msg
    );
    
    setMessages(truncatedMessages);
    
    showToast("Pesan diedit! 😸", 'success', 2000);
    
    // Generate new AI response untuk conversation yang sudah di-truncate
    await regenerateFromEdit();
  };

  const handleCancelEdit = () => {
    setMessages(prev => prev.map(msg => ({ ...msg, isEditing: false })));
  };


  const regenerateFromEdit = async () => {
    // Tampilkan loading state sementara
    const loadingMessage: ChatMessage = {
      id: "temp-loading",
      content: "",
      isUser: false,
      timestamp: new Date().toLocaleTimeString(),
      isRegenerating: true
    };
    
    setMessages(prev => [...prev, loadingMessage]);

    try {
      // Call Gemini API with current message state
      const aiResponse = await sendMessageToGemini(messages);
      
      const newAIMessage: ChatMessage = {
        id: (Date.now() + Math.random()).toString(),
        content: aiResponse,
        isUser: false,
        timestamp: new Date().toLocaleTimeString()
      };

      // Replace loading message dengan AI response
      setMessages(prev => prev.map(msg => 
        msg.id === "temp-loading" ? newAIMessage : msg
      ));
      
      showToast("Respons kucing diperbarui! 🐾", 'success', 2000);
    } catch (error: any) {
      console.error('Error regenerating message:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + Math.random()).toString(),
        content: error.message || 'Ada yang salah dengan kucing~ 😿 Coba lagi ya!',
        isUser: false,
        timestamp: new Date().toLocaleTimeString()
      };

      // Replace loading message dengan error message
      setMessages(prev => prev.map(msg => 
        msg.id === "temp-loading" ? errorMessage : msg
      ));
      
      showToast('Gagal memperbarui respons 😿', 'error', 3000);
    }
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      isUser: true,
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Call Gemini API
      const aiResponse = await sendMessageToGemini(updatedMessages);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        isUser: false,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, aiMessage]);

      // Extract inti percakapan dan simpan ke chatConversations
      try {
        const conversationSummary = await extractConversationSummary(content, aiResponse);
        
        const newConversation: ChatConversation = {
          userMessage: content,
          aiResponse: aiResponse,
          timestamp: new Date(),
          summary: conversationSummary
        };

        setChatConversations(prev => [...prev, newConversation]);
        console.log('✅ Conversation summary extracted:', conversationSummary);
        
      } catch (summaryError) {
        console.error('⚠️ Error extracting conversation summary:', summaryError);
        // Continue without blocking user experience
      }

    } catch (error: any) {
      console.error('Error sending message:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: error.message || 'Ada yang salah dengan kucing~ 😿 Coba lagi ya!',
        isUser: false,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, errorMessage]);
      showToast('Gagal mengirim pesan 😿', 'error', 3000);
    } finally {
      setIsLoading(false);
    }
  };

  // Save chat summary when modal is closed
  const handleClose = async () => {
    // Save chat summaries if user is authenticated and has conversations
    if (currentUser && userData && chatConversations.length > 0) {
      try {
        await saveChatSummary(
          chatConversations, 
          currentUser.uid, 
          currentUser.email || '', 
          userData.nickname || 'User'
        );
        console.log('✅ Chat summary saved successfully');
      } catch (error) {
        console.error('⚠️ Error saving chat summary:', error);
        // Don't show error to user to avoid confusion
      }
    }

    // Reset conversation state
    setChatConversations([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full h-[600px] md:h-[700px] flex flex-col border-4 border-amber-300">
        {/* Header dengan tema brown-orange-yellow */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 md:p-6 rounded-t-3xl flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 md:gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-amber-300/30 to-orange-300/30 rounded-full flex items-center justify-center border-2 border-amber-200/50">
                <span className="text-xl md:text-2xl">🐱</span>
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold font-cat mb-1 md:mb-1">Nekomo ChatBot</h2>
                <p className="text-amber-100 text-sm hidden md:block">Asisten AI kucing untuk kesehatan mental Anda 🐾</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:text-amber-200 transition-colors duration-200 p-2 rounded-full hover:bg-white/20"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages Area dengan background gradient */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-gradient-to-b from-amber-50/30 via-orange-50/20 to-yellow-50/30">
          <div className="p-4 space-y-4">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                onStartEdit={handleStartEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
              />
            ))}
            
            {/* Typing indicator dengan tema */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg px-4 py-2 rounded-bl-sm max-w-xs border border-amber-200">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" />
                    </div>
                    <span className="text-sm text-amber-700 font-medium">Nekomo sedang mengetik...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area dengan tema */}
        <div className="flex-shrink-0 p-3 md:p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-t border-amber-200 rounded-b-3xl">
          <ChatInput 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            placeholder="Ceritakan perasaan Anda pada Nekomo... 🐱"
          />
        </div>
      </div>
    </div>
  );
};

export const ChatbotModal: React.FC<ChatbotModalProps> = ({ isOpen, onClose }) => {
  return (
    <ToastProvider>
      <ChatbotModalContent isOpen={isOpen} onClose={onClose} />
    </ToastProvider>
  );
};