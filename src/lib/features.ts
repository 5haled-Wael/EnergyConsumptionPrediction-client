import type { PredictInput } from '../api/contract';

export interface FeatureInfo {
  label: string;
  group: 'Indoor' | 'Outdoor' | 'Time';
  unit?: string;
  step?: number;
  min: number;
  max: number;
  default: number;
}

export const FEATURES: Record<
  keyof Omit<
    PredictInput,
    'actual_watts' | 'tariff_per_kwh' | 'peak_tariff_per_kwh' | 'co2_kg_per_kwh'
  >,
  FeatureInfo
> = {
  T1: {
    label: 'Kitchen temperature',
    group: 'Indoor',
    unit: '°C',
    step: 0.5,
    min: 15,
    max: 27,
    default: 21.5,
  },
  RH_1: {
    label: 'Kitchen humidity',
    group: 'Indoor',
    unit: '%',
    min: 25,
    max: 65,
    default: 40,
  },
  T2: {
    label: 'Living room temperature',
    group: 'Indoor',
    unit: '°C',
    step: 0.5,
    min: 15,
    max: 30,
    default: 20,
  },
  RH_2: {
    label: 'Living room humidity',
    group: 'Indoor',
    unit: '%',
    min: 20,
    max: 60,
    default: 40.5,
  },
  T_out: {
    label: 'Outdoor temperature',
    group: 'Outdoor',
    unit: '°C',
    step: 0.5,
    min: -5,
    max: 28,
    default: 7,
  },
  RH_out: {
    label: 'Outdoor humidity',
    group: 'Outdoor',
    unit: '%',
    min: 20,
    max: 100,
    default: 83,
  },
  Hour: { label: 'Hour of day', group: 'Time', min: 0, max: 23, default: 18 },
  Weekday: { label: 'Day of week', group: 'Time', min: 0, max: 6, default: 2 },
};

export type ModelFeatureKey = keyof typeof FEATURES;

export const FEATURE_KEYS = Object.keys(FEATURES) as ModelFeatureKey[];

export const DEFAULT_INPUT: PredictInput = {
  T1: FEATURES.T1.default,
  RH_1: FEATURES.RH_1.default,
  T2: FEATURES.T2.default,
  RH_2: FEATURES.RH_2.default,
  T_out: FEATURES.T_out.default,
  RH_out: FEATURES.RH_out.default,
  Hour: FEATURES.Hour.default,
  Weekday: FEATURES.Weekday.default,
};

export const featureInfo = (f: ModelFeatureKey): FeatureInfo => FEATURES[f];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
