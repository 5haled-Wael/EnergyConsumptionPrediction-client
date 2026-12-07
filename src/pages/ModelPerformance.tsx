import { Cpu, GitBranch, Layers, ShieldCheck } from 'lucide-react';
import StatCard from '../components/ui/StateCard';

const ENGINEERED_FEATURES = [
  {
    name: 'delta_T_kitchen_out',
    formula: 'T1 − T_out',
    purpose: 'Thermal gradient between kitchen and outdoors',
  },
  {
    name: 'delta_T_living_out',
    formula: 'T2 − T_out',
    purpose: 'Thermal gradient between living room and outdoors',
  },
  {
    name: 'delta_T_kitchen_living',
    formula: 'T1 − T2',
    purpose: 'Internal heat differential across rooms',
  },
  {
    name: 'delta_RH_kitchen_out',
    formula: 'RH_1 − RH_out',
    purpose: 'Indoor-outdoor moisture contrast (kitchen)',
  },
  {
    name: 'delta_RH_living_out',
    formula: 'RH_2 − RH_out',
    purpose: 'Indoor-outdoor moisture contrast (living room)',
  },
  {
    name: 'delta_RH_kitchen_living',
    formula: 'RH_1 − RH_2',
    purpose: 'Internal humidity gradient from cooking/appliances',
  },
  {
    name: 'RH_1',
    formula: 'Raw kitchen RH (%)',
    purpose: 'Direct indicator of cooking and kettle/washer activity',
  },
  {
    name: 'hour_sin, hour_cos',
    formula: 'sin/cos(2π · hour / 24)',
    purpose: 'Continuous cyclical encoding of time of day',
  },
  {
    name: 'dow_sin, dow_cos, is_weekend',
    formula: 'sin/cos(2π · dow / 7), dow ≥ 5',
    purpose: 'Weekly occupancy and weekend routine patterns',
  },
];

export default function ModelPerformance() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Model architecture & pipeline</h2>
        <p className="text-sm text-muted">
          Production inference specifications for the deployed appliance load
          estimator.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Cpu}
          label="Core estimator"
          value="RandomForest"
          hint="150 decision trees · squared error"
        />
        <StatCard
          icon={Layers}
          label="Target transform"
          value="log1p / expm1"
          hint="Handles right-skewed appliance spikes"
        />
        <StatCard
          icon={ShieldCheck}
          label="Retransformation bias"
          value="Duan Smearing"
          hint="OOF smear correction to mean Wh"
        />
        <StatCard
          icon={GitBranch}
          label="Feature contract"
          value="7 → 12"
          hint="Shared training/serving transformer"
        />
      </div>

      <section className="card">
        <h3 className="mb-1 font-medium">
          Shared feature engineering (`appliance_features.py`)
        </h3>
        <p className="mb-4 text-sm text-muted">
          Raw sensor inputs are deterministically transformed inside the
          Scikit-Learn pipeline to prevent training-serving skew.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted">
              <tr>
                <th className="pb-2 font-medium">Engineered feature</th>
                <th className="pb-2 font-medium">Formula</th>
                <th className="pb-2 font-medium">Physical signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ENGINEERED_FEATURES.map((f) => (
                <tr key={f.name}>
                  <td className="py-2.5 font-mono text-xs text-accent">
                    {f.name}
                  </td>
                  <td className="py-2.5 font-mono text-xs text-muted">
                    {f.formula}
                  </td>
                  <td className="py-2.5 text-muted">{f.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h3 className="mb-2 font-medium">Explainability & decision support</h3>
        <p className="text-sm leading-relaxed text-muted">
          For every live request, the inference engine computes exact 4-group
          Shapley values across all 16 feature coalitions (
          <code className="text-foreground">Time of Day</code>,{' '}
          <code className="text-foreground">Kitchen Climate</code>,{' '}
          <code className="text-foreground">Living Room Climate</code>, and{' '}
          <code className="text-foreground">Outdoor Weather</code>), scans a
          24-hour rolling 3-hour window to recommend off-peak appliance
          scheduling, and derives log-space tolerance bounds from the OOF
          smearing factor to flag anomalous live meter readings.
        </p>
      </section>
    </div>
  );
}
