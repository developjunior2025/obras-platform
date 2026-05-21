import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const PurchaseOrdersPage = () => {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: () => api.get('/purchase/orders').then(r => r.data),
  });

  const stateColors: Record<string, string> = { draft: 'gray', sent: 'blue', purchase: 'green', done: 'green', cancel: 'red' };
  const stateLabels: Record<string, string> = { draft: 'Borrador', sent: 'Enviada', purchase: 'Confirmada', done: 'Completada', cancel: 'Cancelada' };

  return (
    <div>
      <div className="page-header">
        <h2>🛒 Órdenes de Compra</h2>
        <button className="btn btn-primary" id="new-purchase-order">+ Nueva OC</button>
      </div>

      {/* Stepper visual example */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title">Flujo de Orden de Compra</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {['Borrador', 'Enviada', 'Confirmada', 'Recibida', 'Facturada'].map((step, i, arr) => (
            <React.Fragment key={step}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: i === 2 ? 'var(--accent)' : 'var(--bg-dark)', border: '2px solid ' + (i <= 2 ? 'var(--accent)' : 'var(--border)'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                  {i <= 2 ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: 11, color: i === 2 ? 'var(--accent-hover)' : 'var(--text-muted)' }}>{step}</span>
              </div>
              {i < arr.length - 1 && <div style={{ flex: 1, height: 2, background: i < 2 ? 'var(--accent)' : 'var(--border)', margin: '0 4px', marginBottom: 18 }} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Número</th><th>Proveedor</th><th>Obra</th><th>Total</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando...</td></tr>}
              {(orders ?? []).map((o: any) => (
                <tr key={o.id}>
                  <td style={{ color: 'var(--accent-hover)', fontWeight: 600 }}>{o.name ?? `OC-${o.id}`}</td>
                  <td>{o.partner_id ?? '—'}</td>
                  <td>{o.project_id ?? '—'}</td>
                  <td>${Number(o.amount_total ?? 0).toLocaleString('es-AR')}</td>
                  <td><span className={`badge badge-${stateColors[o.state] ?? 'gray'}`}>{stateLabels[o.state] ?? o.state}</span></td>
                  <td><button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 12 }}>Ver</button></td>
                </tr>
              ))}
              {!isLoading && !orders?.length && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Sin órdenes de compra</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
