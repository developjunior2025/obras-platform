import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface IProject { id: number; name: string; }

interface IBalance {
  totalIngresos: number;
  totalEgresos: number;
  saldo: number;
  margenPct: number;
  saludFinanciera: 'positiva' | 'negativa';
  desglose: {
    ingresosPorTipo: { tipo: string; total: string }[];
    egresosPorCategoria: { categoria: string; total: string }[];
  };
}

interface IMovimiento {
  tipo: 'ingreso' | 'egreso';
  categoria: string;
  monto: number;
  fecha: string;
  descripcion?: string;
}

const CAT_ES: Record<string, string> = {
  anticipo: 'Anticipo', valuacion: 'Valuación', cobro: 'Cobro', ajuste: 'Ajuste',
  material: 'Material', mano_de_obra: 'Mano de Obra', subcontrato: 'Subcontrato',
  equipo: 'Equipo', gasto_general: 'Gasto General',
};

export const FinancialReportsPage = () => {
  const [obraId, setObraId] = useState<string>('');
  const [desde, setDesde] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [hasta, setHasta] = useState(new Date().toISOString().split('T')[0]);

  const { data: projects } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => api.get('/project/projects').then(r => r.data),
  });

  const { data: balance, isLoading: balanceLoading } = useQuery<IBalance>({
    queryKey: ['balance', obraId],
    queryFn: () => api.get(`/accounting/obras/${obraId}/reportes/balance`).then(r => r.data),
    enabled: !!obraId,
  });

  const { data: periodo, isLoading: periodoLoading } = useQuery<{ movimientos: IMovimiento[]; resumen: any }>({
    queryKey: ['periodo', obraId, desde, hasta],
    queryFn: () => api.get(`/accounting/obras/${obraId}/reportes/periodo`, { params: { desde, hasta } }).then(r => r.data),
    enabled: !!obraId,
  });

  const chartData = balance ? [
    { name: 'Ingresos', valor: Number(balance.totalIngresos), fill: '#6366f1' },
    { name: 'Egresos', valor: Number(balance.totalEgresos), fill: '#ef4444' },
    { name: 'Saldo', valor: Math.abs(Number(balance.saldo)), fill: balance.saldo >= 0 ? '#22c55e' : '#ef4444' },
  ] : [];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>📊 Reportes Financieros por Obra</h2>
      </div>

      {/* Selector de obra */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'block' }}>Obra / Proyecto</label>
        <select value={obraId} onChange={e => setObraId(e.target.value)} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13, minWidth: 300 }}>
          <option value="">— Selecciona una obra —</option>
          {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {!obraId && (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Selecciona una obra para ver su balance y reportes financieros.
        </div>
      )}

      {obraId && (
        <>
          {/* Balance general */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-label">Total Ingresos</div>
              <div className="stat-value success">${balanceLoading ? '...' : Number(balance?.totalIngresos ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Egresos</div>
              <div className="stat-value" style={{ color: 'var(--danger)' }}>${balanceLoading ? '...' : Number(balance?.totalEgresos ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Saldo Disponible</div>
              <div className="stat-value" style={{ color: (balance?.saldo ?? 0) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {balanceLoading ? '...' : `${(balance?.saldo ?? 0) >= 0 ? '+' : '-'}$${Math.abs(Number(balance?.saldo ?? 0)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Margen Neto</div>
              <div className="stat-value accent">{balanceLoading ? '...' : `${balance?.margenPct ?? 0}%`}</div>
              {balance && (
                <div style={{ fontSize: 11, marginTop: 4, color: balance.saludFinanciera === 'positiva' ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                  {balance.saludFinanciera === 'positiva' ? '✅ Saludable' : '⚠️ En Déficit'}
                </div>
              )}
            </div>
          </div>

          {/* Gráfica balance */}
          {!balanceLoading && chartData.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-title">Balance Ingreso vs. Egreso vs. Saldo</div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 13 }} />
                  <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString('es-AR')}`} contentStyle={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="valor" name="Importe" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <rect key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Desglose por tipo / categoría */}
          {balance && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div className="card">
                <div className="card-title">Ingresos por Tipo</div>
                <table style={{ width: '100%', fontSize: 13 }}>
                  <thead><tr><th style={{ textAlign: 'left', padding: '6px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>Tipo</th><th style={{ textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>Total</th></tr></thead>
                  <tbody>
                    {balance.desglose.ingresosPorTipo.map(row => (
                      <tr key={row.tipo}>
                        <td style={{ padding: '6px 0' }}>{CAT_ES[row.tipo] ?? row.tipo}</td>
                        <td style={{ textAlign: 'right', color: 'var(--success)', fontWeight: 600 }}>${Number(row.total).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    {!balance.desglose.ingresosPorTipo.length && <tr><td colSpan={2} style={{ color: 'var(--text-muted)', padding: '8px 0' }}>Sin datos</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="card">
                <div className="card-title">Egresos por Categoría</div>
                <table style={{ width: '100%', fontSize: 13 }}>
                  <thead><tr><th style={{ textAlign: 'left', padding: '6px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>Categoría</th><th style={{ textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11 }}>Total</th></tr></thead>
                  <tbody>
                    {balance.desglose.egresosPorCategoria.map(row => (
                      <tr key={row.categoria}>
                        <td style={{ padding: '6px 0' }}>{CAT_ES[row.categoria] ?? row.categoria}</td>
                        <td style={{ textAlign: 'right', color: 'var(--danger)', fontWeight: 600 }}>${Number(row.total).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    {!balance.desglose.egresosPorCategoria.length && <tr><td colSpan={2} style={{ color: 'var(--text-muted)', padding: '8px 0' }}>Sin datos</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Movimientos por período */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div className="card-title" style={{ margin: 0 }}>Movimientos por Período</div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 6 }}>Desde</label>
                  <input type="date" value={desde} onChange={e => setDesde(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 12 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 6 }}>Hasta</label>
                  <input type="date" value={hasta} onChange={e => setHasta(e.target.value)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 12 }} />
                </div>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Tipo</th><th>Categoría</th><th>Descripción</th><th>Fecha</th><th style={{ textAlign: 'right' }}>Importe (ARS)</th></tr></thead>
                <tbody>
                  {periodoLoading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando movimientos...</td></tr>}
                  {(periodo?.movimientos ?? []).map((m: IMovimiento, idx: number) => (
                    <tr key={idx}>
                      <td><span className={`badge ${m.tipo === 'ingreso' ? 'badge-green' : 'badge-gray'}`}>{m.tipo === 'ingreso' ? '↑ Ingreso' : '↓ Egreso'}</span></td>
                      <td>{CAT_ES[m.categoria] ?? m.categoria}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{m.descripcion || '—'}</td>
                      <td>{m.fecha ? new Date(m.fecha).toLocaleDateString('es-AR') : '—'}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: m.monto >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {m.monto >= 0 ? '+' : ''}${Math.abs(Number(m.monto)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  {!periodoLoading && !(periodo?.movimientos ?? []).length && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>Sin movimientos en el período seleccionado.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {periodo?.resumen && (
              <div style={{ display: 'flex', gap: 24, padding: '12px 0 0', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', marginTop: 12 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Ingresos período: <strong style={{ color: 'var(--success)' }}>${Number(periodo.resumen.totalIngresos).toLocaleString('es-AR')}</strong></span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Egresos período: <strong style={{ color: 'var(--danger)' }}>${Number(periodo.resumen.totalEgresos).toLocaleString('es-AR')}</strong></span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Saldo período: <strong style={{ color: periodo.resumen.saldo >= 0 ? 'var(--success)' : 'var(--danger)' }}>${Number(periodo.resumen.saldo).toLocaleString('es-AR')}</strong></span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
