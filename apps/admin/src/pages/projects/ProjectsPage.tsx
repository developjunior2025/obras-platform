import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Construction, Calendar, ShieldCheck } from 'lucide-react';

export const ProjectsPage = () => {
  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => api.get('/admin/projects').then(r => r.data),
  });

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
        <Construction size={24} color="#6366f1" />
        <h2>Gestión de Obras (Admin)</h2>
      </div>

      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Cargando obras...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {(projects ?? []).map((project: any) => (
            <div key={project.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '14px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{project.name}</h3>
                  <span className="badge badge-blue">Activo</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <ShieldCheck size={16} color="var(--success)" />
                    <span>Contratista ID: <strong>{project.company_id ?? '1'}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <Calendar size={16} />
                    <span>Fecha Límite: {project.date_end ? new Date(project.date_end).toLocaleDateString('es-MX') : 'Indefinida'}</span>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: #{project.id}</span>
                <span style={{ fontSize: '12px', color: 'var(--accent-hover)', fontWeight: 500, cursor: 'pointer' }}>Auditar →</span>
              </div>
            </div>
          ))}
          
          {!(projects?.length) && (
            <div className="card" style={{ gridColumn: '1 / -1', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No hay obras registradas en la plataforma.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
