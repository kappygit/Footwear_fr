import React from 'react';

/* ───────────────────────────────────────────
   Table — clean, minimal, right-aligned nums
   ─────────────────────────────────────────── */

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ children, className = '' }) => (
  <div className={`w-full overflow-x-auto ${className}`}>
    <table className="w-full text-sm text-left">
      {children}
    </table>
  </div>
);

export const Thead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-gray-50/80 border-b border-gray-200">
    {children}
  </thead>
);

export const Th: React.FC<{
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
}> = ({ children, align = 'left', className = '' }) => (
  <th
    className={`
      px-4 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-wider
      ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}
      ${className}
    `}
  >
    {children}
  </th>
);

export const Tbody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody className="divide-y divide-gray-100">
    {children}
  </tbody>
);

export const Tr: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}> = ({ children, onClick, className = '' }) => (
  <tr
    onClick={onClick}
    className={`
      transition-colors duration-100
      hover:bg-primary-50/50
      ${onClick ? 'cursor-pointer' : ''}
      ${className}
    `}
  >
    {children}
  </tr>
);

export const Td: React.FC<{
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  mono?: boolean;
  className?: string;
  colSpan?: number;
}> = ({ children, align = 'left', mono = false, className = '', colSpan }) => (
  <td
    colSpan={colSpan}
    className={`
      px-4 py-3 text-sm text-gray-700 whitespace-nowrap
      ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}
      ${mono ? 'font-mono tabular-nums' : ''}
      ${className}
    `}
  >
    {children}
  </td>
);

// Standard semantic aliases
export const TableHeader = Thead;
export const TableBody = Tbody;
export const TableRow = Tr;
export const TableHead = Th;
export const TableCell = Td;
