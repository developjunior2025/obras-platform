import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface ICashflow {
  cashflow: { week: string; ingresos: number; egresos: number }[];
  totalIngresos: number;
  totalEgresos: number;
  balance: number;
}

interface IMovimiento {
  id: string;
  tipo: 'ingreso' | 'egreso';
  concepto: string;
  categoria: string;
  monto: number;
  fecha: string;
  referencia?: string | null;
  project_id?: number | null;
  pagado?: boolean;
  proveedor?: string;
}

interface IPendiente {
  id: number;
  concepto: string;
  categoria: string;
  proveedor?: string;
  numero_factura?: string;
  monto: number;
  fecha: string;
  project_id?: number | null;
}

const CAT_ES: Record<string, string> = {
  anticipo: 'Anticipo', valuacion: 'Valuación', cobro: 'Cobro', ajuste: 'Ajuste',
  material: 'Material', mano_de_obra: 'Mano de Obra', subcontrato: 'Subcontrato',
  equipo: 'Equipo', gasto_general: 'Gasto General',
};

export const TreasuryPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'cashflow' | 'movimientos' | 'pendientes'>('cashflow');

  const { data: accounts } = useQuery<{ id: number; name: string; balance: number }[]>({
    queryKey: ['bank-accounts'],
    queryFn: () => api.get('/treasury/bank-accounts').then(r => r.data),
  });

  const { data: cashflowData, isLoading: loadingCashflow } = useQuery<ICashflow>({
    queryKey: ['treasury-cashflow'],
    queryFn: () => api.get('/treasury/cashflow').then(r => r.data),
  });

  const { data: movements, isLoading: loadingMovements } = useQuery<IMovimiento[]>({
    queryKey: ['treasury-movements'],
    queryFn: () => api.get('/treasury/movements').then(r => r.data),
    enabled: tab === 'movimientos',
  });

  const { data: pendientes, isLoading: loadingPendientes } = useQuery<IPendiente[]>({
    queryKey: ['treasury-pending'],
    queryFn: () => api.get('/treasury/pending-payments').then(r => r.data),
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/treasury/payments/${id}/pay`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treasury-pending'] });
      queryClient.invalidateQueries({ queryKey: ['treasury-cashflow'] });
      queryClient.invalidateQueries({ queryKey: ['bank-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['treasury-movements'] });
    },
    onError: (err: any) => alert('Error: ' + (err.response?.data?.message || err.message)),
  });

  const chartData = cashflowData?.cashflow ?? [];
  const pendingTotal = (pendientes ?? []).reduce((s, p) => s + p.monto, 0);

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 18px',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    background: active ? 'var(--accent)' : 'transparent',
    color: active ? 'white' : 'var(--text-muted)',
    transition: 'all 0.15s',
  });

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>🏦 Tesorería</h2>
        {pendientes && pendientes.length > 0 && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '6px 14px', fontSize: 13, color: 'var(--danger)', fontWeight: 600 }}>
            ⚠️ {pendientes.length} pago{pendientes.length > 1 ? 's' : ''} pendiente{pendientes.length > 1 ? 's' : ''} · ${pendingTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })} MXN
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {(accounts ?? []).map((acc) => (
          <div className="stat-card" key={acc.id}>
            <div className="stat-label">{acc.name}</div>
            <div className="stat-value" style={{ color: acc.balance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
              {acc.balance >= 0 ? '' : '-'}${Math.abs(acc.balance).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        ))}
        <div className="stat-card">
          <div className="stat-label">Total Ingresos (8 sem)</div>
          <div className="stat-value success">
            {loadingCashflow ? '—' : `$${Number(cashflowData?.totalIngresos ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Egresos (8 sem)</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {loadingCashflow ? '—' : `$${Number(cashflowData?.totalEgresos ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pagos Pendientes</div>
          <div className="stat-value" style={{ color: pendingTotal > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
            ${pendingTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-card)', borderRadius: 10, padding: 4, border: '1px solid var(--border)', width: 'fit-content' }}>
        <button style={tabStyle(tab === 'cashflow')} onClick={() => setTab('cashflow')}>📈 Flujo de Caja</button>
        <button style={tabStyle(tab === 'movimientos')} onClick={() => setTab('movimientos')}>🔄 Movimientos</button>
        <button style={tabStyle(tab === 'pendientes')} onClick={() => setTab('pendientes')}>
          💳 Pagos Pendientes {(pendientes ?? []).length > 0 && <span style={{ background: 'var(--danger)', color: 'white', borderRadius: 10, padding: '1px 6px', fontSize: 10, marginLeft: 4 }}>{pendientes!.length}</span>}
        </button>
      </div>

      {/* Tab: Flujo de Caja */}
      {tab === 'cashflow' && (
        <div className="card">
          <div className="card-title">Flujo de Caja — Últimas 8 semanas (Ingresos vs. Egresos reales de obras)</div>
          {loadingCashflow ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Calculando flujo de caja...</div>
          ) : chartData.every(w => w.ingresos === 0 && w.egresos === 0) ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>📊</div>
              Sin movimientos registrados aún. Ve a <strong>Ingresos</strong> o <strong>Egresos</strong> y registra los primeros movimientos de tus obras para ver el flujo de caja aquí.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="gradIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradEgresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip
                  formatter={(v: any) => `$${Number(v).toLocaleString('es-AR')}`}
                  contentStyle={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 8 }}
                />
                <Area type="monotone" dataKey="ingresos" name="Ingresos" stroke="#22c55e" fill="url(#gradIngresos)" strokeWidth={2} />
                <Area type="monotone" dataKey="egresos" name="Egresos" stroke="#ef4444" fill="url(#gradEgresos)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Tab: Movimientos */}
      {tab === 'movimientos' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Concepto / Descripción</th>
                  <th>Categoría</th>
                  <th>Referencia</th>
                  <th>Fecha</th>
                  <th style={{ textAlign: 'right' }}>Importe (ARS)</th>
                </tr>
              </thead>
              <tbody>
                {loadingMovements && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Cargando movimientos...</td></tr>
                )}
                {(movements ?? []).map(m => (
                  <tr key={m.id}>
                    <td>
                      <span className={`badge ${m.tipo === 'ingreso' ? 'badge-green' : 'badge-gray'}`}>
                        {m.tipo === 'ingreso' ? '↑ Ingreso' : '↓ Egreso'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{m.concepto || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{CAT_ES[m.categoria] ?? m.categoria}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{m.referencia || '—'}</td>
                    <td>{m.fecha ? new Date(m.fecha).toLocaleDateString('es-AR') : '—'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: m.tipo === 'ingreso' ? 'var(--success)' : 'var(--danger)' }}>
                      {m.tipo === 'ingreso' ? '+' : '-'}${Number(m.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
                {!loadingMovements && !(movements ?? []).length && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>🔄</div>
                      Sin movimientos registrados. Registra ingresos y egresos en tus obras para verlos aquí.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Pagos Pendientes */}
      {tab === 'pendientes' && (
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>
            💳 Egresos pendientes de pago
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Proveedor</th>
                  <th>Factura</th>
                  <th>Categoría</th>
                  <th>Fecha</th>
                  <th style={{ textAlign: 'right' }}>Monto (ARS)</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {loadingPendientes && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Cargando pendientes...</td></tr>
                )}
                {(pendientes ?? []).map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 500 }}>{p.concepto || '—'}</td>
                    <td>{p.proveedor || '—'}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.numero_factura || '—'}</td>
                    <td style={{ fontSize: 12 }}>{CAT_ES[p.categoria] ?? p.categoria}</td>
                    <td>{p.fecha ? new Date(p.fecha).toLocaleDateString('es-AR') : '—'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--danger)' }}>
                      ${Number(p.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <button
                        onClick={() => {
                          if (confirm(`¿Confirmar pago de $${Number(p.monto).toLocaleString('es-AR')} a ${p.proveedor || 'proveedor'}?`)) {
                            markPaidMutation.mutate(p.id);
                          }
                        }}
                        disabled={markPaidMutation.isPending}
                        className="btn btn-outline"
                        style={{ padding: '5px 12px', fontSize: 12, borderColor: 'var(--success)', color: 'var(--success)' }}
                      >
                        ✓ Marcar Pagado
                      </button>
                    </td>
                  </tr>
                ))}
                {!loadingPendientes && !(pendientes ?? []).length && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                      No hay egresos pendientes de pago. ¡Todo al día!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {(pendientes ?? []).length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 0 0', borderTop: '1px solid var(--border)', marginTop: 12 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--danger)' }}>
                Total pendiente: ${pendingTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })} MXN
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
