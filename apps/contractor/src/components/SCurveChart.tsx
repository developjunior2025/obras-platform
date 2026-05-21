import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SCurveData {
  period: string;
  plannedPct: number;
  actualPct: number;
}

export const SCurveChart = ({ data }: { data: SCurveData[] }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="period" />
        <YAxis tickFormatter={(val) => `${val}%`} />
        <Tooltip formatter={(value) => `${value}%`} />
        <Legend />
        <Area type="monotone" dataKey="plannedPct" name="Avance Planeado" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
        <Area type="monotone" dataKey="actualPct" name="Avance Real" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
      </AreaChart>
    </ResponsiveContainer>
  );
};
