export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const TagMap: Record<number, HeadingTag> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
};

export function Heading({ level = 1, className, children, ...props }: HeadingProps) {
  const Tag = TagMap[level];
  return (
    <Tag className={['text-5xl font-bold text-[#04AABD] text-center mt-20', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </Tag>
  );
}
