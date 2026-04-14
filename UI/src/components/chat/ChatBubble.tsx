import type { Message } from '../../types';

interface ChatBubbleProps {
  message: Message;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-rose-200 to-orange-200 flex items-center justify-center mr-2.5 mt-0.5 shadow-sm">
          <span className="text-xs font-semibold text-rose-500">A</span>
        </div>
      )}

      <div className={`flex flex-col gap-1 max-w-[72%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`
            relative px-4 py-3 rounded-2xl leading-relaxed text-sm shadow-sm
            ${
              isUser
                ? 'bg-gradient-to-br from-rose-400 to-orange-300 text-white rounded-br-sm'
                : 'bg-white/80 backdrop-blur-sm text-stone-700 rounded-bl-sm border border-white/80'
            }
          `}
        >
          {message.content}
        </div>
        <span className="text-[10px] text-stone-400 px-1">
          {formatTime(message.created_at)}
        </span>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-orange-300 flex items-center justify-center ml-2.5 mt-0.5 shadow-sm">
          <span className="text-xs font-semibold text-white">Y</span>
        </div>
      )}
    </div>
  );
}
