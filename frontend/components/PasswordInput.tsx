'use client';
import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/** Password field with a show/hide (eye) button. Accepts every normal input prop. */
const PasswordInput = forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>>(function PasswordInput({ className = 'input', ...rest }, ref) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input ref={ref} {...rest} type={show ? 'text' : 'password'} className={`${className} pr-10`} />
      <button type="button" onClick={() => setShow((v) => !v)} tabIndex={-1} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-muted hover:bg-neutral-100 hover:text-ink">
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
});
export default PasswordInput;
