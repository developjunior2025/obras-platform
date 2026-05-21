import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Trash2, Plus } from 'lucide-react';

export const CategoriesSettings = () => {
  const queryClient = useQueryClient();
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'ingreso' | 'egreso'>('ingreso');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-movement-categories'],
    queryFn: () => api.get('/accounting/movement-categories').then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (payload: { name: string, type: string }) => api.post('/accounting/movement-categories', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-movement-categories'] });
      setNewCatName('');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/accounting/movement-categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-movement-categories'] });
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    createMutation.mutate({ name: newCatName, type: newCatType });
  };

  if (isLoading) return <div style={{ padding: 24, color: 'var(--text-muted)' }}>Cargando categorías...</div>;

  const ingresos = categories?.filter((c: any) => c.type === 'ingreso') || [];
  const egresos = categories?.filter((c: any) => c.type === 'egreso') || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 24 }}>
      <form onSubmit={handleCreate} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', background: 'var(--bg-dark)', padding: 16, borderRadius: 8, border: '1px solid var(--border)' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>Nueva Categoría</label>
          <input 
            type="text" 
            value={newCatName} 
            onChange={e => setNewCatName(e.target.value)} 
            placeholder="Ej. Anticipo Cliente, Material Eléctrico" 
            style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 13 }}
            required
          />
        </div>
        <div style={{ width: 150 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>Tipo</label>
          <select 
            value={newCatType} 
            onChange={e => setNewCatType(e.target.value as any)}
            style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 13 }}
          >
            <option value="ingreso">Ingreso</option>
            <option value="egreso">Egreso</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 6 }} disabled={createMutation.isPending}>
          <Plus size={16} /> Agregar
        </button>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-sidebar)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Categorías de Ingresos
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ingresos.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No hay categorías de ingresos.</p> : null}
            {ingresos.map((cat: any) => (
              <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-dark)', borderRadius: 6, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{cat.name}</span>
                <button onClick={() => deleteMutation.mutate(cat.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: 4 }} title="Eliminar">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-sidebar)', fontWeight: 600, color: 'var(--text-primary)' }}>
            Categorías de Egresos
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {egresos.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No hay categorías de egresos.</p> : null}
            {egresos.map((cat: any) => (
              <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-dark)', borderRadius: 6, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{cat.name}</span>
                <button onClick={() => deleteMutation.mutate(cat.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: 4 }} title="Eliminar">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
