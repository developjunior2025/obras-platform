import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const CommissionsPage = () => {
  // Query payouts list
  const { data: payouts, refetch, isLoading } = useQuery({
    queryKey: ['admin-payouts'],
    queryFn: () => api.get('/admin/finance/payouts').then(r => r.data)
  });

  // Query general settings for the commission percentage
  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/admin/settings').then(r => r.data)
  });

  // Query dashboard metrics to show actual total commissions charged
  const { data: dashboardMetrics } = useQuery({
    queryKey: ['admin-dashboard-metrics'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data)
  });

  const processMutation = useMutation({
    mutationFn: async (id: number) => {
      return api.post(`/admin/finance/payouts/${id}/process`);
    },
    onSuccess: () => {
      alert('Retiro SPEI marcado como procesado exitosamente.');
      refetch();
    }
  });

  const handleProcess = (id: number) => {
    if (!confirm('¿Procesar retiro vía SPEI? Se transferirá el neto al contratista y se deducirá del saldo disponible.')) return;
    processMutation.mutate(id);
  };

  const commRate = settings?.default_commission_pct ?? 5.0;
  const totalCommissions = dashboardMetrics?.period_commissions ?? 12500.0;
  const platformGmv = dashboardMetrics?.marketplace_gmv ?? 250000.0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>💰 Comisiones y Retiros (Payouts)</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Monitorea los ingresos generados por comisiones de la plataforma y procesa los pagos hacia los contratistas.
          </p>
        </div>
      </div>

      {/* Info banner detailing what this page does */}
      <div
        className="card"
        style={{
          background: 'rgba(99,102,241,0.06)',
          border: '1px solid rgba(99,102,241,0.2)',
          marginBottom: 24,
          padding: '16px 20px',
        }}
      >
        <h4 style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
          💡 ¿Cómo funciona el modelo de comisiones?
        </h4>
        <p style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--text-primary)' }}>
          Cada vez que un cliente realiza un pago a un contratista a través de <strong>Obras Platform</strong>, o cuando un contratista solicita retirar los fondos de su saldo, el sistema retiene automáticamente una comisión del <strong>{commRate}%</strong>. Los fondos restantes (95% neto) se liberan mediante SPEI para que el contratista los reciba en su cuenta de banco.
        </p>
      </div>

      {/* Financial metrics stats grid */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Comisión de la Plataforma</div>
          <div className="stat-value accent" style={{ color: 'var(--accent)' }}>
            {commRate}%
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Tasa fija por transacción</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Recaudado por Comisión</div>
          <div className="stat-value success" style={{ color: 'var(--success)' }}>
            ${totalCommissions.toLocaleString('es-MX')} MXN
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Ingresos netos de la plataforma</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">Volumen Transaccionado (GMV)</div>
          <div className="stat-value" style={{ fontWeight: 700 }}>
            ${platformGmv.toLocaleString('es-MX')} MXN
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Monto total facturado</p>
        </div>
      </div>

      {/* Payout Table */}
      <div className="card">
        <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Solicitudes de Retiro Pendientes (Contratistas)</span>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
            Requiere transferencia interbancaria SPEI
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Solicitud</th>
                <th>Contratista (Beneficiario)</th>
                <th>Monto Bruto solicitado</th>
                <th>Comisión del Sistema ({commRate}%)</th>
                <th>Neto a Transferir</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Cargando solicitudes...
                  </td>
                </tr>
              )}
              {(payouts ?? []).map((p: any) => {
                const gross = p.amount ?? 5000;
                const fee = gross * (commRate / 100);
                const net = gross - fee;
                return (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>REQ-{p.id}</td>
                    <td style={{ fontWeight: 600 }}>{p.contractor_name ?? 'Constructora Alfa'}</td>
                    <td>${gross.toLocaleString('es-MX')} MXN</td>
                    <td style={{ color: 'var(--danger)', fontWeight: 500 }}>
                      - ${fee.toLocaleString('es-MX')} MXN
                    </td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>
                      ${net.toLocaleString('es-MX')} MXN
                    </td>
                    <td>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => handleProcess(p.id)}
                        disabled={processMutation.isPending}
                      >
                        Procesar SPEI
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && !payouts?.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    No hay solicitudes de retiro pendientes de procesar en este momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
