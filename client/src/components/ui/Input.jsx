import { forwardRef } from 'react';
import clsx from 'clsx';

const Input = forwardRef(({ label, error, className, ...props }, ref) => (
  <div>
    {label && <label className="label">{label}</label>}
    <input
      ref={ref}
      className={clsx('input', error && 'border-red-400 focus:border-red-500 focus:ring-red-100', className)}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
