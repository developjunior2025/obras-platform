import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const ContractorsPage = () => {
  const { data: contractors, refetch, isLoading } = useQuery({ queryKey: ['admin-contractors'], queryFn: () => api.get('/admin/contractors').then(r => r.data) });

  const handleVerify = async (id: number) => {
    if (!confirm('¿Verificar a esta empresa (KYC)?')) return;
    await api.patch(`/admin/contractors/${id}/verify`);
    refetch();
  };

  const handleSuspend = async (id: number) => {
    if (!confirm('¿Suspender a este contratista?')) return;
    await api.patch(`/admin/contractors/${id}/suspend`);
    refetch();
  };

  return (
    <div>
      <div className="page-header">
        <h2>🏗️ Gestión de Contratistas</h2>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Nombre / Razón Social</th><th>Obras Activas</th><th>Calificación</th><th>KYC</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando...</td></tr>}
              {(contractors ?? []).map((c: any) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td>{c.active_projects ?? 0}</td>
                  <td>{c.rating ?? '5.0'} ⭐</td>
                  <td>
                    {c.verified ? <span className="badge badge-green">Verificado</span> : <span className="badge badge-gray">Pendiente</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!c.verified && <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => handleVerify(c.id)}>Verificar</button>}
                      <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => handleSuspend(c.id)}>Suspender</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && !contractors?.length && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
