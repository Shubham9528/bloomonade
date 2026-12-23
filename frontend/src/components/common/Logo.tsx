export interface LogoProps extends React.HTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  href?: string;
}

export function Logo({ children, className, href, ...props }: LogoProps) {
  const baseClasses = 'text-2xl font-bold text-[#04AABD]';
  if (href) {
    return (
      <a href={href} className={[baseClasses, className].filter(Boolean).join(' ')} {...props}>
        {children}
      </a>
    );
  }
  return (
    <span className={[baseClasses, className].filter(Boolean).join(' ')} {...props}>
      {children}
    </span>
  );
}
