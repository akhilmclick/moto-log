import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-text-secondary mb-1">{label}</p>
      <p className="text-accent font-bold">{payload[0].value.toFixed(1)} km/L</p>
      {payload[0].payload?.distance && (
        <p className="text-text-muted">{payload[0].payload.distance} km driven</p>
      )}
    </div>
  );
}

export function MileageTrend({ data, average }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-[200px] text-text-muted text-sm">
        Need 2+ full-tank fill-ups for mileage data
      </div>
    );
  }

  const chartData = data.map((d) => ({
    ...d,
    dateLabel: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="dateLabel"
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          domain={['dataMin - 5', 'dataMax + 5']}
          unit=" km/L"
        />
        <Tooltip content={<CustomTooltip />} />
        {average > 0 && (
          <ReferenceLine
            y={average}
            stroke="#06b6d4"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            label={{ value: `Avg: ${average}`, position: 'right', fill: '#06b6d4', fontSize: 10 }}
          />
        )}
        <Line
          type="monotone"
          dataKey="kmPerLiter"
          stroke="#f97316"
          strokeWidth={2.5}
          dot={{ fill: '#f97316', strokeWidth: 0, r: 4 }}
          activeDot={{ fill: '#f97316', strokeWidth: 2, stroke: '#fff', r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
