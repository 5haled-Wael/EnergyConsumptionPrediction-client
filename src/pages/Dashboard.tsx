import { useMemo, useState } from 'react';
import { Clock, DollarSign, TrendingUp, Zap } from 'lucide-react';
import { analyzeEnergy } from '../api/client';
import { useApi } from '../hooks/useApi';
import PageState from '../components/ui/PageState';
import StatCard from '../components/ui/StateCard';
import HourlyChart from '../components/dashboard/HourlyChart';
import { DAYS, DEFAULT_INPUT } from '../lib/features';

export default function Dashboard() {
  const now = useMemo(() => new Date(), []);
  const [weekday, setWeekday] = useState<number>(() => (now.getDay() + 6) % 7);
  const currentHour = now.getHours();

  const outlook = useApi(`dashboard-outlook-${weekday}`, () =>
    analyzeEnergy({
      ...DEFAULT_INPUT,
      Hour: currentHour,
      Weekday: weekday,
    }),
  );

  if (!outlook.data) {
    return <PageState loading={outlook.loading} error={outlook.error} />;
  }

  const { summary, schedule_24h, drivers } = outlook.data;

  const hourlyData = schedule_24h.hourly.map((pt) => ({
    hour: pt.label,
    kwh: pt.kw,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">24-hour energy outlook</h2>
            <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
              Live API
            </span>
          </div>
          <p className="text-sm text-muted">
            Model: {summary.model_name} · Forecasted load profile at{' '}
            {String(currentHour).padStart(2, '0')}:00 under baseline home
            climate.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DAYS.map((d, idx) => (
            <button
              key={d}
              type="button"
              onClick={() => setWeekday(idx)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                weekday === idx
                  ? 'border-accent bg-accent-soft font-medium text-accent'
                  : 'border-border bg-surface text-muted hover:text-foreground'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Zap}
          label="Current est. load"
          value={summary.estimated_watts.toLocaleString()}
          unit="W"
          hint={`${summary.status} (${summary.load_band})`}
        />
        <StatCard
          icon={DollarSign}
          label="Projected daily / monthly"
          value={schedule_24h.daily_kwh.toFixed(2)}
          unit="kWh/d"
          hint={`~$${summary.monthly_cost}/mo · ${summary.monthly_co2_kg} kg CO₂`}
        />
        <StatCard
          icon={TrendingUp}
          label="Peak 3h window"
          value={schedule_24h.peak_window.label}
          hint={`Avg ~${schedule_24h.peak_window.avg_watts} W`}
        />
        <StatCard
          icon={Clock}
          label="Best 3h window"
          value={schedule_24h.best_window.label}
          hint={`Avg ~${schedule_24h.best_window.avg_watts} W (-${schedule_24h.shift_savings.peak_load_drop_pct}%)`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card">
          <div className="mb-4">
            <h3 className="font-medium">
              Hourly demand forecast ({DAYS[weekday]})
            </h3>
            <p className="text-sm text-muted">Estimated power demand in kW</p>
          </div>
          <HourlyChart data={hourlyData} />
        </section>

        <section className="card space-y-4 self-start">
          <div>
            <h3 className="font-medium">Actionable guidance</h3>
            <p className="mt-1.5 text-sm font-medium">{summary.headline}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {summary.tip}
            </p>
          </div>

          <div className="border-t border-border pt-3">
            <p className="mb-2 text-xs font-medium text-muted">
              Current condition drivers
            </p>
            <dl className="space-y-2 text-sm">
              {drivers.map((d) => (
                <div key={d.factor} className="flex justify-between">
                  <dt className="text-muted">{d.factor}</dt>
                  <dd
                    className={`font-medium tabular-nums ${
                      d.direction === 'up'
                        ? 'text-red-600'
                        : d.direction === 'down'
                          ? 'text-accent'
                          : 'text-muted'
                    }`}
                  >
                    {d.impact_watts > 0 ? '+' : ''}
                    {d.impact_watts} W
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
