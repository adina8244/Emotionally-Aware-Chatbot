export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  emotion?: string;
}

export interface MoodPoint {
  id: string;
  conversation_id: string;
  score: number;
  created_at: string;
  label?: string;
}

export interface ChatResponse {
  reply: string;
  message?: Message;
  mood_score?: number;
}

export interface MessagesResponse {
  messages: Message[];
}

export interface MoodResponse {
  mood_points: MoodPoint[];
}

export type Tab = 'chat' | 'mood';
