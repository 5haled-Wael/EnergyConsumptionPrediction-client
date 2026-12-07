import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  icon: LucideIcon;
}

export default function StateCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
}: Props) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="size-4 text-accent" />
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">
        {value}
        {unit && (
          <span className="ms-1 text-sm font-normal text-muted">{unit}</span>
        )}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
