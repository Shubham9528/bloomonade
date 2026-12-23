export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function Button({ children, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center rounded-md border border-transparent bg-[#04AABD] px-4 py-2 text-sm font-medium text-white shadow-sm',
        'hover:bg-[#038fa0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39A1AC] focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:pointer-events-none',
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
