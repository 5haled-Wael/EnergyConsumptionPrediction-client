import type { EnergyAnalyzeResponse, PredictInput } from './contract';

const BASE = (
  import.meta.env.VITE_API_URL || 'https://5alid.pythonanywhere.com'
).replace(/\/$/, '');

export async function analyzeEnergy(
  input: PredictInput,
): Promise<EnergyAnalyzeResponse> {
  const res = await fetch(`${BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      T1: input.T1,
      RH_1: input.RH_1,
      T2: input.T2,
      RH_2: input.RH_2,
      T_out: input.T_out,
      RH_out: input.RH_out,
      hour: input.Hour,
      day_of_week: input.Weekday,
      ...(input.actual_watts !== undefined
        ? { actual_watts: input.actual_watts }
        : {}),
      ...(input.tariff_per_kwh !== undefined
        ? { tariff_per_kwh: input.tariff_per_kwh }
        : {}),
      ...(input.peak_tariff_per_kwh !== undefined
        ? { peak_tariff_per_kwh: input.peak_tariff_per_kwh }
        : {}),
      ...(input.co2_kg_per_kwh !== undefined
        ? { co2_kg_per_kwh: input.co2_kg_per_kwh }
        : {}),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.detail || `Request failed (${res.status})`);
  }

  return res.json();
}
