import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface IAdminMetrics {
  active_users: number;
  active_projects: number;
  marketplace_gmv: number;
  period_commissions: number;
}

interface ICashflow {
  cashflow: { week: string; ingresos: number; egresos: number }[];
  totalIngresos: number;
  totalEgresos: number;
}

export const DashboardPage = () => {
  const { data: metrics, isLoading: loadingMetrics } = useQuery<IAdminMetrics>({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
  });

  // Reuse treasury cashflow endpoint for the GMV trend chart
  const { data: cashflowData, isLoading: loadingTrend } = useQuery<ICashflow>({
    queryKey: ['admin-gmv-trend'],
    queryFn: () => api.get('/treasury/cashflow').then(r => r.data),
  });

  const trendData = (cashflowData?.cashflow ?? []).map(w => ({
    name: w.week,
    gmv: w.ingresos,
  }));

  return (
    <div>
      <div className="page-header">
        <h2>📈 Métricas Globales de la Plataforma</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Usuarios Activos</div>
          <div className="stat-value">
            {loadingMetrics ? '—' : (metrics?.active_users ?? 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Obras en Curso</div>
          <div className="stat-value">
            {loadingMetrics ? '—' : (metrics?.active_projects ?? 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">GMV Marketplace</div>
          <div className="stat-value accent">
            ${Number(metrics?.marketplace_gmv ?? 0).toLocaleString('es-MX')}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Comisiones Generadas (5%)</div>
          <div className="stat-value success">
            ${Number(metrics?.period_commissions ?? 0).toLocaleString('es-MX')}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Tendencia de Ingresos — Últimas 8 semanas</div>
        {loadingTrend ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Cargando datos...
          </div>
        ) : trendData.every(d => d.gmv === 0) ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Sin facturas registradas aún. Los datos aparecerán aquí en cuanto se registren transacciones en el sistema.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: '#64748b' }} />
              <Tooltip
                formatter={(v: any) => `$${Number(v).toLocaleString('es-MX')}`}
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="gmv"
                name="Ingresos GMV"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ fill: '#6366f1', r: 4 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
