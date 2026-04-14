import { apiFetch } from './config';
import type { ChatResponse, MessagesResponse } from '../types';

export async function sendMessage(
  conversationId: string,
  content: string
): Promise<ChatResponse> {
  return apiFetch<ChatResponse>('/chat', {
    method: 'POST',
    body: JSON.stringify({ conversation_id: conversationId, message: content }),
  });
}

export async function fetchMessages(conversationId: string): Promise<MessagesResponse> {
  return apiFetch<MessagesResponse>(`/conversations/${conversationId}/messages`);
}
