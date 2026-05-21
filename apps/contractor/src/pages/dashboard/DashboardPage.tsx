import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { BudgetVarianceChart } from '../../components/BudgetVarianceChart';
import { SCurveChart } from '../../components/SCurveChart';

interface IDashboardMetrics {
  activeProjects: number;
  pendingTasks: number;
  dueInvoices: number;
  overallProgress: number;
  sCurve: { period: string; plannedPct: number; actualPct: number }[];
  variance: { taskName: string; budget: number; actual: number }[];
}

export const DashboardPage = () => {
  const { data: metrics, isLoading } = useQuery<IDashboardMetrics>({
    queryKey: ['dashboard-metrics'],
    queryFn: () => api.get('/project/dashboard-metrics').then(r => r.data),
  });

  const sCurveData = metrics?.sCurve ?? [];
  const varianceData = metrics?.variance ?? [];

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard General</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Obras Activas</div>
          <div className="stat-value accent">
            {isLoading ? '—' : (metrics?.activeProjects ?? 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tareas Pendientes</div>
          <div className="stat-value">
            {isLoading ? '—' : (metrics?.pendingTasks ?? 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Facturas por Vencer</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {isLoading ? '—' : (metrics?.dueInvoices ?? 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avance General</div>
          <div className="stat-value success">
            {isLoading ? '—' : `${metrics?.overallProgress ?? 0}%`}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <div className="card-title">Curva S — Avance de obra</div>
          {sCurveData.length > 0 ? (
            <SCurveChart data={sCurveData} />
          ) : (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {isLoading ? 'Cargando...' : 'Sin datos de tareas aún. Crea tareas con fechas límite para ver la Curva S.'}
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-title">Presupuesto vs Real</div>
          {varianceData.length > 0 ? (
            <BudgetVarianceChart data={varianceData} />
          ) : (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {isLoading ? 'Cargando...' : 'Sin datos de presupuesto. Crea obras con presupuesto para ver la varianza.'}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Obras recientes</div>
        {isLoading ? (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Cargando obras...</div>
        ) : varianceData.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Nombre</th><th>Presupuesto</th><th>Ejercido</th><th>Varianza</th></tr>
              </thead>
              <tbody>
                {varianceData.map((p, i) => {
                  const varianza = p.budget - p.actual;
                  return (
                    <tr key={i}>
                      <td>{p.taskName}</td>
                      <td>${Number(p.budget).toLocaleString('es-AR')}</td>
                      <td>${Number(p.actual).toLocaleString('es-AR')}</td>
                      <td style={{ color: varianza >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                        {varianza >= 0 ? '+' : ''}${Number(varianza).toLocaleString('es-AR')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
            Sin obras registradas aún.
          </div>
        )}
      </div>
    </div>
  );
};
