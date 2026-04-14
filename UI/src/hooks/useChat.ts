import { useState, useEffect, useCallback } from 'react';
import { sendMessage, fetchMessages } from '../api/chat';
import type { Message } from '../types';

/** Shown when there is no server history yet (new chat or non‑continued thread). */
export const LOCAL_WELCOME_MESSAGE_ID = 'local-welcome';

const WELCOME_ASSISTANT_TEXT =
  "Hi there - first, how are you doing today? I'd love to hear how you're feeling and what's on your mind, whenever you're ready.";

function buildWelcomeMessage(conversationId: string): Message {
  return {
    id: LOCAL_WELCOME_MESSAGE_ID,
    conversation_id: conversationId,
    role: 'assistant',
    content: WELCOME_ASSISTANT_TEXT,
    created_at: new Date().toISOString(),
  };
}

export function useChat(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMessages(conversationId);
      const rows = data.messages ?? [];
      setMessages(
        rows.length === 0
          ? [buildWelcomeMessage(conversationId)]
          : rows
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const send = useCallback(
    async (content: string): Promise<boolean> => {
      const optimisticMsg: Message = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticMsg]);
      setSending(true);
      setError(null);
      try {
        const data = await sendMessage(conversationId, content);
        const reply: Message = {
          id: `reply-${Date.now()}`,
          conversation_id: conversationId,
          role: 'assistant',
          content: data.reply,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, reply]);
        return true;
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
        setError(err instanceof Error ? err.message : 'Failed to send message');
        return false;
      } finally {
        setSending(false);
      }
    },
    [conversationId]
  );

  return { messages, loading, sending, error, send, reload: loadMessages };
}
