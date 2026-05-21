import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const ModerationPage = () => {
  const { data: listings, refetch, isLoading } = useQuery({ queryKey: ['admin-listings'], queryFn: () => api.get('/admin/marketplace/listings').then(r => r.data) });

  const handleApprove = async (id: number) => {
    await api.patch(`/admin/marketplace/listings/${id}/approve`);
    refetch();
  };

  const handleReject = async (id: number) => {
    const reason = prompt('Motivo del rechazo:');
    if (!reason) return;
    await api.patch(`/admin/marketplace/listings/${id}/reject`, { reason });
    refetch();
  };

  return (
    <div>
      <div className="page-header">
        <h2>🏪 Moderación del Marketplace</h2>
      </div>

      <div className="card">
        <div className="card-title">Listings Pendientes de Aprobación</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Título</th><th>Vendedor</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando...</td></tr>}
              {(listings ?? []).map((L: any) => (
                <tr key={L.id}>
                  <td>{L.id}</td>
                  <td style={{ fontWeight: 500 }}>{L.title}</td>
                  <td>{L.contractor_name ?? '—'}</td>
                  <td>${Number(L.price ?? 0).toLocaleString('es-MX')}</td>
                  <td><span className="badge badge-gray">{L.state ?? 'pending'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 11, borderColor: 'var(--success)', color: 'var(--success)' }} onClick={() => handleApprove(L.id)}>Aprobar</button>
                      <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => handleReject(L.id)}>Rechazar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && !listings?.length && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No hay listings pendientes</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
