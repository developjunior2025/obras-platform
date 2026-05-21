import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VarianceData {
  taskName: string;
  budget: number;
  actual: number;
}

export const BudgetVarianceChart = ({ data }: { data: VarianceData[] }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="taskName" />
        <YAxis />
        <Tooltip formatter={(value) => `$${value}`} />
        <Legend />
        <Bar dataKey="budget" name="Presupuesto" fill="#1890ff" />
        <Bar dataKey="actual" name="Costo Real" fill="#ff4d4f" />
      </BarChart>
    </ResponsiveContainer>
  );
};
