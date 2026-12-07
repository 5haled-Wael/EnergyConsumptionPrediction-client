export interface PredictInput {
  T1: number;
  RH_1: number;
  T2: number;
  RH_2: number;
  T_out: number;
  RH_out: number;
  Hour: number;
  Weekday: number;
  actual_watts?: number;
  tariff_per_kwh?: number;
  peak_tariff_per_kwh?: number;
  co2_kg_per_kwh?: number;
}

export interface EnergySummary {
  status: 'Low' | 'Normal' | 'High';
  load_band: 'Baseline' | 'Moderate' | 'Spike';
  estimated_watts: number;
  estimated_kw: number;
  typical_wh_10min: number;
  expected_wh_10min: number;
  day_percentile: number;
  daily_kwh: number;
  monthly_kwh: number;
  monthly_cost: number;
  monthly_co2_kg: number;
  headline: string;
  tip: string;
  model_name: string;
}

export interface DriverFactor {
  factor: string;
  impact_watts: number;
  direction: 'up' | 'down' | 'neutral';
  note: string;
}

export interface HourlyForecastPoint {
  hour: number;
  label: string;
  watts: number;
  kw: number;
  status: 'Low' | 'Normal' | 'High';
}

export interface TimeWindow {
  label: string;
  start_hour: number;
  avg_watts: number;
}

export interface Schedule24h {
  hourly: HourlyForecastPoint[];
  daily_kwh: number;
  best_window: TimeWindow;
  peak_window: TimeWindow;
  shift_savings: {
    cycle_kwh: number;
    per_cycle: number;
    monthly_20_cycles: number;
    peak_load_drop_pct: number;
  };
}

export interface MeterCheck {
  actual_watts: number;
  expected_watts: number;
  normal_range_watts: [number, number];
  ratio_to_expected: number;
  status:
    | 'Normal'
    | 'Slightly Elevated'
    | 'Unusually High'
    | 'Lower Than Usual';
  message: string;
}

export interface EnergyAnalyzeResponse {
  summary: EnergySummary;
  drivers: DriverFactor[];
  schedule_24h: Schedule24h;
  meter_check: MeterCheck | null;
}
