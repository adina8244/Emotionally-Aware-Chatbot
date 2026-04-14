export function TypingIndicator() {
    return (
      <div className="flex justify-start mb-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-rose-200 to-orange-200 flex items-center justify-center mr-2.5 mt-0.5 shadow-sm">
          <span className="text-xs font-semibold text-rose-500">A</span>
        </div>
        <div className="bg-white/80 backdrop-blur-sm border border-white/80 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-rose-300 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }
  