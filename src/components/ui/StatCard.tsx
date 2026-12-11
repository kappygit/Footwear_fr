import React from 'react';

/* ───────────────────────────────────────────
   StatCard — KPI metric card for dashboards
   ─────────────────────────────────────────── */

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  trend,
  className = '',
}) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-xl p-5 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-gray-500">
            {label}
          </p>
          <p className="text-2xl font-semibold tracking-tight text-gray-900 tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <p className={`text-xs font-medium ${trend.positive ? 'text-success-600' : 'text-error-600'}`}>
              {trend.value}
            </p>
          )}
        </div>
        {icon && (
          <div className="text-gray-400 shrink-0 mt-0.5">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
