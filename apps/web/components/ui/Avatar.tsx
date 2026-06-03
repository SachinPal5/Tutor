import { clsx } from 'clsx';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const initials = name
    ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const sizeClass = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-base' }[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? 'Avatar'}
        className={clsx('rounded-full object-cover', sizeClass, className)}
      />
    );
  }

  return (
    <div className={clsx('rounded-full bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center', sizeClass, className)}>
      {initials}
    </div>
  );
}
