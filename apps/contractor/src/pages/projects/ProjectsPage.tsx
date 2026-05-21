import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { ProjectStatusBadge } from '../../components/ProjectStatusBadge';
import type { ProjectState } from '../../components/ProjectStatusBadge';
import { Construction, Plus, Calendar, DollarSign } from 'lucide-react';

export const ProjectsPage = () => {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', budget: '', state: 'draft' });
  const [error, setError] = useState('');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/project/projects').then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.post('/project/projects', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowCreateModal(false);
      setNewProject({ name: '', budget: '', state: 'draft' });
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Error al crear la obra');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name || !newProject.budget) {
      setError('Por favor, rellena todos los campos.');
      return;
    }
    createMutation.mutate({
      name: newProject.name,
      budget_total: parseFloat(newProject.budget),
      state: newProject.state,
      active: true,
    });
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Construction size={24} color="#6366f1" />
          Obras y Proyectos
        </h2>
        <button 
          onClick={() => setShowCreateModal(true)} 
          className="btn btn-primary" 
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Plus size={16} /> Nueva Obra
        </button>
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
                  <ProjectStatusBadge state={project.state as ProjectState} />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <DollarSign size={16} color="var(--success)" />
                    <span>Presupuesto: <strong>${Number(project.budget_total ?? 0).toLocaleString('es-AR')}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    <Calendar size={16} />
                    <span>Creado: {new Date(project.created_at || Date.now()).toLocaleDateString('es-AR')}</span>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: #{project.id}</span>
                <Link to={`/projects/${project.id}`} style={{ fontSize: '12px', color: 'var(--accent-hover)', fontWeight: 500, textDecoration: 'none' }}>
                  Gestionar →
                </Link>
              </div>
            </div>
          ))}
          
          {!(projects?.length) && (
            <div className="card" style={{ gridColumn: '1 / -1', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No tienes obras creadas actualmente. ¡Haz clic en "Nueva Obra" para comenzar!
            </div>
          )}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '450px', background: 'var(--bg-card)', position: 'relative' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Crear Nueva Obra</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Nombre de la Obra</label>
                <input 
                  type="text" 
                  value={newProject.name} 
                  onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))}
                  required 
                  placeholder="Edificio Residencial Las Palmas"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Presupuesto Estimado (ARS)</label>
                <input 
                  type="number" 
                  value={newProject.budget} 
                  onChange={e => setNewProject(p => ({ ...p, budget: e.target.value }))}
                  required 
                  placeholder="1500000"
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Estado Inicial</label>
                <select 
                  value={newProject.state} 
                  onChange={e => setNewProject(p => ({ ...p, state: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', cursor: 'pointer' }}
                >
                  <option value="draft">Borrador (Diseño)</option>
                  <option value="in_progress">En Ejecución</option>
                  <option value="done">Entregado</option>
                </select>
              </div>

              {error && <div style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</div>}

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'end', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" disabled={createMutation.isPending} className="btn btn-primary">
                  {createMutation.isPending ? 'Creando...' : 'Crear Obra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
