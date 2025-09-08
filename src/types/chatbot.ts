export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: string;
  isEditing?: boolean;
  isEdited?: boolean;
  editedAt?: string;
  isRegenerating?: boolean;
}

export interface ChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}