export interface ChatConversation {
  userMessage: string;
  aiResponse: string;
  timestamp: Date;
  summary: string;
}

export interface ChatSummary {
  userId: string;
  userEmail: string;
  userNickname: string;
  sessionId: string;
  conversations: ChatConversation[];
  overallSummary: string;
  emotionalState: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatSummaryForFirestore {
  userId: string;
  userEmail: string;
  userNickname: string;
  sessionId: string;
  conversations: {
    userMessage: string;
    aiResponse: string;
    timestamp: Date; // Regular Date object (serverTimestamp() not allowed in arrays)
    summary: string;
  }[];
  overallSummary: string;
  emotionalState: string;
  createdAt: any; // Firestore serverTimestamp()
  updatedAt: any; // Firestore serverTimestamp()
}