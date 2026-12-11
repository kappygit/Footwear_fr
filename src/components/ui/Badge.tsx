import React from 'react';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'outline';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:  'bg-gray-100 text-gray-700',
  primary:  'bg-primary-50 text-primary-700',
  success:  'bg-success-50 text-success-700',
  warning:  'bg-warning-50 text-warning-700',
  error:    'bg-error-50 text-error-700',
  outline:  'bg-white text-gray-600 border border-gray-300',
};

const dotColors: Record<BadgeVariant, string> = {
  default:  'bg-gray-400',
  primary:  'bg-primary-500',
  success:  'bg-success-500',
  warning:  'bg-warning-500',
  error:    'bg-error-500',
  outline:  'bg-gray-400',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  dot = false,
  className = '',
}) => {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        px-2 py-0.5 rounded-md
        text-xs font-medium whitespace-nowrap
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant]}`} />
      )}
      {children}
    </span>
  );
};
