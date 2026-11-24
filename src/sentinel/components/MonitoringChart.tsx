import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface LatencyChartProps {
  title: string;
  subtitle: string;
  data: { time: string; primary: number; secondary?: number }[];
  primaryLabel: string;
  secondaryLabel?: string;
  unit?: string;
}

export const MonitoringLatencyChart: React.FC<LatencyChartProps> = ({
  title,
  subtitle,
  data,
  primaryLabel,
  secondaryLabel,
  unit = 'ms',
}) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
    <div className="mb-4">
      <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
        {title}
      </h3>
      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.45} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#102A56',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontSize: '12px',
            }}
            formatter={(val: unknown, name?: string | number) => [
              `${String(val ?? '')} ${unit}`,
              String(name ?? ''),
            ]}
          />
          <Area
            type="monotone"
            dataKey="primary"
            name={primaryLabel}
            stroke="#2563EB"
            fill="#EFF6FF"
            fillOpacity={0.6}
            strokeWidth={2}
          />
          {secondaryLabel && (
            <Area
              type="monotone"
              dataKey="secondary"
              name={secondaryLabel}
              stroke="#0D9488"
              fill="#0D9488"
              fillOpacity={0.12}
              strokeWidth={2}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
);

interface DistributionBarChartProps {
  title: string;
  subtitle: string;
  data: { label: string; count: number; color?: string }[];
}

export const MonitoringDistributionChart: React.FC<DistributionBarChartProps> = ({
  title,
  subtitle,
  data,
}) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-5 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
    <div className="mb-4">
      <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
        {title}
      </h3>
      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.45} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#102A56',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="count" name="Sample Count" radius={[6, 6, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell key={entry.label + idx} fill={entry.color ?? '#2563EB'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);
