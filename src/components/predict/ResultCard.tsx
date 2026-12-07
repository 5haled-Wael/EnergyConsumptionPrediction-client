import { Activity, Clock, Lightbulb } from 'lucide-react';
import type { EnergyAnalyzeResponse } from '../../api/contract';

const GAUGE_MAX = 300;
const ARC = 'M 20 100 A 80 80 0 0 1 180 100';

function Gauge({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, (value / GAUGE_MAX) * 100));
  return (
    <svg viewBox="0 0 200 110" className="mx-auto w-full max-w-xs">
      <path
        d={ARC}
        pathLength={100}
        fill="none"
        stroke="var(--color-border)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d={ARC}
        pathLength={100}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${pct} 100`}
        style={{ transition: 'stroke-dasharray 0.5s ease' }}
      />
    </svg>
  );
}

interface Props {
  result: EnergyAnalyzeResponse | null;
  loading: boolean;
  error: string | null;
}

export default function ResultCard({ result, loading, error }: Props) {
  const summary = result?.summary;
  const drivers = result?.drivers ?? [];
  const schedule = result?.schedule_24h;
  const meter = result?.meter_check;

  const maxAbs = Math.max(1, ...drivers.map((d) => Math.abs(d.impact_watts)));

  const statusBadge =
    summary?.status === 'High'
      ? 'bg-red-50 text-red-600'
      : summary?.status === 'Low'
        ? 'bg-emerald-50 text-emerald-700'
        : 'bg-accent-soft text-accent';

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">Predicted consumption</p>
        {summary && (
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-medium ${statusBadge}`}
          >
            {summary.status} · {summary.load_band}
          </span>
        )}
      </div>

      {error ? (
        <p className="py-10 text-center text-sm text-red-600">{error}</p>
      ) : (
        <div
          className={
            loading ? 'opacity-60 transition-opacity' : 'transition-opacity'
          }
        >
          <div className="relative mt-2">
            <Gauge value={summary?.expected_wh_10min ?? 0} />
            <div className="absolute inset-x-0 bottom-0 text-center">
              <span className="text-4xl font-semibold tabular-nums">
                {summary ? summary.expected_wh_10min.toFixed(0) : '—'}
              </span>
              <span className="ms-1 text-sm text-muted">Wh</span>
            </div>
          </div>

          <p className="mt-2 text-center text-xs text-muted tabular-nums">
            {summary
              ? `~${summary.estimated_watts.toLocaleString()} W (${summary.estimated_kw} kW) · 10-min interval`
              : 'Estimated energy for one 10-minute interval'}
          </p>

          {summary && (
            <>
              <dl className="mt-6 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Typical (median)</dt>
                  <dd className="font-medium tabular-nums">
                    {summary.typical_wh_10min.toFixed(1)} Wh
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Daily & monthly est.</dt>
                  <dd className="font-medium tabular-nums">
                    {summary.daily_kwh} kWh/d · ${summary.monthly_cost}/mo
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Est. carbon footprint</dt>
                  <dd className="font-medium tabular-nums">
                    {summary.monthly_co2_kg} kg CO₂/mo
                  </dd>
                </div>
              </dl>

              {meter && (
                <div className="mt-5 rounded-lg border border-border bg-background p-3 text-xs">
                  <div className="mb-1 flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1.5">
                      <Activity className="size-3.5 text-accent" />
                      Live meter check
                    </span>
                    <span
                      className={
                        meter.status === 'Normal' ||
                        meter.status === 'Lower Than Usual'
                          ? 'text-accent'
                          : 'text-red-600'
                      }
                    >
                      {meter.status}
                    </span>
                  </div>
                  <p className="leading-relaxed text-muted">{meter.message}</p>
                </div>
              )}

              {drivers.length > 0 && (
                <div className="mt-6 border-t border-border pt-4">
                  <p className="mb-3 text-sm text-muted">
                    Shapley driver attribution
                  </p>
                  <ul className="space-y-3">
                    {drivers.map((d) => {
                      const up = d.impact_watts > 0;
                      const neutral = d.direction === 'neutral';
                      return (
                        <li key={d.factor}>
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{d.factor}</span>
                            <span
                              className={`font-medium tabular-nums ${
                                neutral
                                  ? 'text-muted'
                                  : up
                                    ? 'text-red-600'
                                    : 'text-accent'
                              }`}
                            >
                              {up ? '+' : ''}
                              {d.impact_watts} W
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 rounded bg-background">
                            <div
                              className={`h-full rounded ${
                                neutral
                                  ? 'bg-muted/40'
                                  : up
                                    ? 'bg-red-400'
                                    : 'bg-accent'
                              }`}
                              style={{
                                width: `${(Math.abs(d.impact_watts) / maxAbs) * 100}%`,
                              }}
                            />
                          </div>
                          <p className="mt-1 text-[11px] text-muted">
                            {d.note}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="mt-6 border-t border-border pt-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-sm font-medium">
                  <Lightbulb className="size-4 text-accent" />
                  <span>Smart recommendations</span>
                </div>
                <div className="space-y-2 rounded-lg bg-accent-soft/60 p-3 text-xs leading-relaxed text-foreground">
                  <p className="font-medium">{summary.headline}</p>
                  <p>{summary.tip}</p>
                  {schedule && (
                    <p className="flex items-center gap-1.5 pt-1 text-muted">
                      <Clock className="size-3.5 shrink-0 text-accent" />
                      <span>
                        Best 3h window:{' '}
                        <strong className="text-foreground">
                          {schedule.best_window.label}
                        </strong>{' '}
                        (~{schedule.best_window.avg_watts} W avg)
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
