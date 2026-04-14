import { useState, useRef, type KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  return (
    <div className="flex items-end gap-3 p-4 bg-white/60 backdrop-blur-md border-t border-white/60 rounded-b-3xl">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        disabled={disabled}
        placeholder="Share what's on your mind..."
        rows={1}
        className="
          flex-1 resize-none bg-white/70 rounded-2xl px-4 py-3 text-sm text-stone-700
          placeholder:text-stone-300 border border-white/80 focus:outline-none focus:border-rose-200
          focus:ring-2 focus:ring-rose-100 transition-all duration-200 leading-relaxed
          disabled:opacity-50 max-h-[140px] overflow-y-auto
        "
      />
      <button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className="
          flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
          bg-gradient-to-br from-rose-400 to-orange-300 text-white shadow-md
          hover:shadow-lg hover:scale-105 active:scale-95
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-md
        "
        aria-label="Send message"
      >
        {disabled ? (
          <LoadingSpinner size="sm" className="border-white/40 border-t-white" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
