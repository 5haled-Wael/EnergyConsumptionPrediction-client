import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  height?: string;
  className?: string;
  children: ReactNode;
}

export default function ChartCard({
  title,
  subtitle,
  height = 'h-64',
  className = '',
  children,
}: Props) {
  return (
    <section className={`card ${className}`}>
      <h3 className="font-medium">{title}</h3>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      <div className={`mt-4 w-full ${height}`}>{children}</div>
    </section>
  );
}
