import clsx from 'clsx';

// Display avatar with initials fallback when no image
export default function Avatar({ user, size = 'md', className }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  const initials = (user?.name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (user?.avatar?.url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={user.avatar.url}
        alt={user.name}
        className={clsx(
          'rounded-full object-cover ring-2 ring-white',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 ring-2 ring-white',
        sizes[size],
        className
      )}
    >
      {initials}
    </div>
  );
}
