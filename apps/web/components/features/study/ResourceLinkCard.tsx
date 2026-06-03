import type { ResourceLink } from '@/types';

const PLATFORM_CONFIG: Record<ResourceLink['platform'], { label: string; color: string; icon: string }> = {
  youtube:   { label: 'YouTube',   color: 'bg-red-50 border-red-200 text-red-700',     icon: '▶' },
  instagram: { label: 'Instagram', color: 'bg-pink-50 border-pink-200 text-pink-700',  icon: '📸' },
  telegram:  { label: 'Telegram',  color: 'bg-blue-50 border-blue-200 text-blue-700',  icon: '✈' },
  whatsapp:  { label: 'WhatsApp',  color: 'bg-green-50 border-green-200 text-green-700', icon: '💬' },
  other:     { label: 'Link',      color: 'bg-gray-50 border-gray-200 text-gray-700',  icon: '🔗' },
};

interface Props { link: ResourceLink; }

export default function ResourceLinkCard({ link }: Props) {
  const cfg = PLATFORM_CONFIG[link.platform];
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer noopener"
      className={`flex items-center gap-3 p-3 rounded-xl border ${cfg.color} hover:opacity-90 transition-opacity`}
    >
      <span className="text-lg leading-none">{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm leading-snug truncate">{link.title}</p>
        {link.description && <p className="text-xs opacity-70 truncate mt-0.5">{link.description}</p>}
      </div>
      <span className="text-xs font-medium opacity-60 shrink-0">{cfg.label} ↗</span>
    </a>
  );
}
