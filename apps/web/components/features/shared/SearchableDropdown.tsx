'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { clsx } from 'clsx';

interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  loading?: boolean;
  error?: string;
  clearable?: boolean;
}

export default function SearchableDropdown({ options, value, onChange, placeholder = 'Select…', label, loading, error, clearable }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);
  const filtered = query ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="w-full" ref={ref}>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={clsx(
            'flex items-center justify-between w-full rounded-lg border px-3 py-2 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500',
            error ? 'border-red-300' : 'border-gray-300'
          )}
        >
          <span className={selected ? 'text-gray-900' : 'text-gray-400'}>{selected?.label ?? placeholder}</span>
          <div className="flex items-center gap-1">
            {clearable && value && (
              <span onClick={(e) => { e.stopPropagation(); onChange(''); }} className="text-gray-400 hover:text-gray-600">
                <X size={14} />
              </span>
            )}
            <ChevronDown size={14} className="text-gray-400" />
          </div>
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
            <div className="p-2 border-b border-gray-100">
              <div className="flex items-center gap-2 px-2 py-1 bg-gray-50 rounded-md">
                <Search size={13} className="text-gray-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search…"
                  className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
                />
              </div>
            </div>
            <ul className="max-h-48 overflow-y-auto py-1">
              {loading && <li className="px-4 py-2 text-sm text-gray-400">Loading…</li>}
              {!loading && filtered.length === 0 && <li className="px-4 py-2 text-sm text-gray-400">No results</li>}
              {filtered.map((o) => (
                <li
                  key={o.value}
                  onClick={() => { onChange(o.value); setOpen(false); setQuery(''); }}
                  className={clsx(
                    'px-4 py-2 text-sm cursor-pointer hover:bg-indigo-50 hover:text-indigo-700',
                    o.value === value ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-700'
                  )}
                >
                  {o.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
