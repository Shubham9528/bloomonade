export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export function Input({ id, label, error, className, ...props }: InputProps) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-[#111111] mb-1">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className={[
          'block w-full rounded-md border px-3 py-2 text-sm shadow-sm placeholder:text-[#6b7280]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-0',
          error
            ? 'border-[#DC2626] focus-visible:ring-[#DC2626]'
            : 'border-[#cbd5e1] focus-visible:ring-[#04AABD]',
          className,
        ].filter(Boolean).join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-[#DC2626]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
