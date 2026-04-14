import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 px-6 text-center">
      <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center shadow-sm">
        {icon}
      </div>
      <p className="text-sm font-semibold text-stone-500">{title}</p>
      {description && (
        <p className="text-xs text-stone-400 max-w-xs leading-relaxed">{description}</p>
      )}
    </div>
  );
}
