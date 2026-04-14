import { useEffect, useRef } from 'react';
import { useChat } from '../hooks/useChat';
import { ChatBubble } from '../components/chat/ChatBubble';
import { ChatInput } from '../components/chat/ChatInput';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorMessage } from '../components/ui/ErrorMessage';

interface ChatViewProps {
  conversationId: string;
  onMoodDataChanged?: () => void;
}

export function ChatView({ conversationId, onMoodDataChanged }: ChatViewProps) {
  const { messages, loading, sending, error, send, reload } = useChat(conversationId);
  const bottomRef = useRef<HTMLDivElement>(null);

  const handleSend = async (content: string) => {
    const sent = await send(content);
    if (sent) {
      onMoodDataChanged?.();
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2 min-h-0">
        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {!loading && error && (
          <ErrorMessage message={error} onRetry={reload} />
        )}

        {!loading && messages.map((message) => (
          <ChatBubble key={message.id} message={message} />
        ))}

        {sending && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>

      {error && !loading && messages.length > 0 && (
        <div className="px-4 pb-1">
          <p className="text-xs text-rose-400 text-center">{error}</p>
        </div>
      )}

      <ChatInput onSend={handleSend} disabled={sending} />
    </div>
  );
}
