import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { tick, tooltipStyle } from '../../lib/chart';

export interface Point {
  time: string;
  actual: number;
  predicted: number;
}

export default function ConsumptionChart({ data }: { data: Point[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
        >
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="time"
            interval={17}
            tick={tick}
            tickLine={false}
            axisLine={false}
          />
          <YAxis tick={tick} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v} Wh`} />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
          <Line
            name="Actual"
            dataKey="actual"
            stroke="var(--color-foreground)"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            name="Predicted"
            dataKey="predicted"
            stroke="var(--color-accent)"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
