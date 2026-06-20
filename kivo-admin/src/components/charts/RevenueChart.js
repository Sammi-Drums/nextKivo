'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

/**
 * @param {object} props
 * @param {Array<{label: string, value: number}>} props.data
 * @param {number} [props.height]
 */
export default function RevenueChart({ data, height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false} />
        <XAxis
          dataKey="label"
          stroke="#3E5170"
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#3E5170"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => {
            if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
            if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
            return v;
          }}
        />
        <Tooltip
          contentStyle={{
            background: '#152133',
            border: '1px solid rgba(255,255,255,.12)',
            borderRadius: '10px',
            fontSize: '12px',
          }}
          labelStyle={{ color: '#EDF2FF' }}
          formatter={(value) => [`${Number(value).toLocaleString()} FCFA`, 'Revenue']}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#00D46A"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#00D46A' }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
