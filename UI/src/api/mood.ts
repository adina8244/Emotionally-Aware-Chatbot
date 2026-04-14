import { apiFetch } from './config';
import type { MoodResponse } from '../types';

export async function fetchMood(conversationId: string): Promise<MoodResponse> {
  return apiFetch<MoodResponse>(`/conversations/${conversationId}/mood`);
}
