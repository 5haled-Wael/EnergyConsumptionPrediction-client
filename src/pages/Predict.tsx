import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { analyzeEnergy } from '../api/client';
import type { EnergyAnalyzeResponse, PredictInput } from '../api/contract';
import { useDebounce } from '../hooks/useDebounce';
import SliderField from '../components/ui/SliderField';
import ResultCard from '../components/predict/ResultCard';
import {
  DAYS,
  DEFAULT_INPUT,
  FEATURE_KEYS,
  featureInfo,
  type ModelFeatureKey,
} from '../lib/features';

const GROUPS = ['Indoor', 'Outdoor', 'Time'] as const;

export default function Predict() {
  const [input, setInput] = useState<PredictInput>(() => ({
    ...DEFAULT_INPUT,
  }));
  const [meterInput, setMeterInput] = useState('');
  const [result, setResult] = useState<EnergyAnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const parsedMeter =
    meterInput.trim() !== '' && !Number.isNaN(Number(meterInput))
      ? Math.max(0, Number(meterInput))
      : undefined;

  const requestPayload: PredictInput = {
    ...input,
    ...(parsedMeter !== undefined ? { actual_watts: parsedMeter } : {}),
  };

  const debouncedJson = useDebounce(JSON.stringify(requestPayload), 300);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    analyzeEnergy(JSON.parse(debouncedJson) as PredictInput)
      .then((r) => !cancelled && setResult(r))
      .catch(
        (e: Error) =>
          !cancelled && setError(e.message || 'Prediction failed. Try again.'),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedJson]);

  const set = (f: ModelFeatureKey) => (v: number) =>
    setInput((p) => ({ ...p, [f]: v }));

  const renderField = (f: ModelFeatureKey) => {
    const info = featureInfo(f);

    if (f === 'Weekday') {
      return (
        <div key={f} className="sm:col-span-2">
          <p className="mb-2 text-sm text-muted">{info.label}</p>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d, i) => (
              <button
                key={d}
                type="button"
                onClick={() => set(f)(i)}
                className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  input.Weekday === i
                    ? 'border-accent bg-accent-soft font-medium text-accent'
                    : 'border-border text-muted hover:bg-background'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <SliderField
        key={f}
        label={info.label}
        unit={info.unit}
        min={info.min}
        max={info.max}
        step={info.step}
        value={input[f]}
        format={
          f === 'Hour' ? (v) => `${String(v).padStart(2, '0')}:00` : undefined
        }
        onChange={set(f)}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">What-if simulator</h2>
          <p className="text-sm text-muted">
            Adjust room climate and schedule to run live inference on the
            deployed model.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setInput({ ...DEFAULT_INPUT });
            setMeterInput('');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface"
        >
          <RotateCcw className="size-4" />
          Reset
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {GROUPS.map((g) => {
            const items = FEATURE_KEYS.filter(
              (f) => featureInfo(f).group === g,
            );
            return (
              <section key={g} className="card">
                <h3 className="mb-4 font-medium">
                  {g === 'Outdoor' ? 'Outdoor weather' : g}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {items.map(renderField)}
                </div>

                {g === 'Time' && (
                  <div className="mt-4 border-t border-border pt-4">
                    <label className="block text-sm">
                      <span className="mb-1 block text-muted">
                        Optional live meter reading (Watts)
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder="e.g. 950"
                        value={meterInput}
                        onChange={(e) => setMeterInput(e.target.value)}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent sm:max-w-xs"
                      />
                    </label>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <ResultCard result={result} loading={loading} error={error} />
        </div>
      </div>
    </div>
  );
}
