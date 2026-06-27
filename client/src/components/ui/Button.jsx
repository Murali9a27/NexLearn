import clsx from 'clsx';

export default function Button({
  children,
  loading = false,
  variant = 'primary',
  className,
  disabled,
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
  };

  return (
    <button
      className={clsx(variants[variant] || 'btn-primary', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {children}
    </button>
  );
}
