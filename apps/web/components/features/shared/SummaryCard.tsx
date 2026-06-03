import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  color?: 'indigo' | 'green' | 'yellow' | 'red' | 'blue';
  subtitle?: string;
}

const colorMap = {
  indigo: { bg: 'bg-indigo-50', icon: 'bg-indigo-600 text-white', text: 'text-indigo-600' },
  green:  { bg: 'bg-green-50',  icon: 'bg-green-600 text-white',  text: 'text-green-600' },
  yellow: { bg: 'bg-yellow-50', icon: 'bg-yellow-500 text-white', text: 'text-yellow-600' },
  red:    { bg: 'bg-red-50',    icon: 'bg-red-600 text-white',    text: 'text-red-600' },
  blue:   { bg: 'bg-blue-50',   icon: 'bg-blue-600 text-white',   text: 'text-blue-600' },
};

export default function SummaryCard({ title, value, icon: Icon, color = 'indigo', subtitle }: Props) {
  const c = colorMap[color];
  return (
    <div className={clsx('rounded-xl border border-gray-200 shadow-sm p-5 flex items-center gap-4', c.bg)}>
      {Icon && (
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center shrink-0', c.icon)}>
          <Icon size={20} />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className={clsx('text-2xl font-bold', c.text)}>{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
