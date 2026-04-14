interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
  }
  
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-10 h-10 border-3',
  };
  
  export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
    return (
      <span
        className={`inline-block rounded-full border-rose-200 border-t-rose-400 animate-spin ${sizeMap[size]} ${className}`}
        role="status"
        aria-label="Loading"
      />
    );
  }
  