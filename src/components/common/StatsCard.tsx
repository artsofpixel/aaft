'use client';

import type { ReactNode } from 'react';

interface StatsCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  color?: 'primary' | 'accent' | 'success' | 'warning' | 'danger';
}

export default function StatsCard({ icon, label, value, subtext, color = 'primary' }: StatsCardProps) {
  const bgMap = {
    primary: 'from-primary/20 to-primary/5',
    accent: 'from-accent/20 to-accent/5',
    success: 'from-success/20 to-success/5',
    warning: 'from-warning/20 to-warning/5',
    danger: 'from-danger/20 to-danger/5',
  };
  const iconBgMap = {
    primary: 'bg-primary/20 text-primary-light',
    accent: 'bg-accent/20 text-accent-light',
    success: 'bg-success/20 text-success',
    warning: 'bg-warning/20 text-warning',
    danger: 'bg-danger/20 text-danger',
  };

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${bgMap[color]} border border-border p-5 hover:border-primary/30 transition-all duration-300 group`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted mb-1">{label}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {subtext && <p className="text-xs text-muted mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBgMap[color]} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
