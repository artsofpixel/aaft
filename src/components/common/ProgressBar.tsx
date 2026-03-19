'use client';

interface ProgressBarProps {
  percentage: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  color?: 'primary' | 'success' | 'accent' | 'warning';
}

export default function ProgressBar({ percentage, size = 'md', showLabel = true, color = 'primary' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
  const colorMap = {
    primary: 'bg-primary',
    success: 'bg-success',
    accent: 'bg-accent',
    warning: 'bg-warning',
  };
  const glowMap = {
    primary: 'shadow-[0_0_8px_rgba(99,102,241,0.5)]',
    success: 'shadow-[0_0_8px_rgba(16,185,129,0.5)]',
    accent: 'shadow-[0_0_8px_rgba(34,211,238,0.5)]',
    warning: 'shadow-[0_0_8px_rgba(245,158,11,0.5)]',
  };

  return (
    <div className="flex items-center gap-2 w-full">
      <div className={`flex-1 bg-surface-hover rounded-full ${heights[size]} overflow-hidden`}>
        <div
          className={`${heights[size]} rounded-full ${colorMap[color]} ${glowMap[color]} transition-all duration-500 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-muted font-medium min-w-[36px] text-right">{Math.round(clamped)}%</span>
      )}
    </div>
  );
}
