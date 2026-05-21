import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { TrendingDown, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type CategoriaEgreso = 'material' | 'mano_de_obra' | 'subcontrato' | 'equipo' | 'gasto_general';

interface IEgreso {
  id: number;
  categoria: CategoriaEgreso;
  monto: number;
  fecha: string;
  proveedor?: string;
  numero_factura?: string;
  descripcion?: string;
  pagado: boolean;
}

interface IProject { id: number; name: string; }

const CAT_LABELS: Record<CategoriaEgreso, string> = {
  material: 'Material',
  mano_de_obra: 'Mano de Obra',
  subcontrato: 'Subcontrato',
  equipo: 'Equipo',
  gasto_general: 'Gasto General',
};

const CAT_COLORS: Record<CategoriaEgreso, string> = {
  material: '#6366f1',
  mano_de_obra: '#f59e0b',
  subcontrato: '#10b981',
  equipo: '#3b82f6',
  gasto_general: '#ef4444',
};

export const JournalEntriesPage = () => {
  const queryClient = useQueryClient();
  const [obraId, setObraId] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    categoria: 'material' as CategoriaEgreso,
    monto: '',
    fecha: new Date().toISOString().split('T')[0],
    proveedor: '',
    numero_factura: '',
    descripcion: '',
    pagado: false,
  });

  const { data: projects } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => api.get('/project/projects').then(r => r.data),
  });

  const { data: egresos, isLoading } = useQuery<IEgreso[]>({
    queryKey: ['egresos', obraId],
    queryFn: () => api.get(`/accounting/obras/${obraId}/egresos`).then(r => r.data),
    enabled: !!obraId,
  });

  const { data: porCategoria } = useQuery<{ categoria: string; total: string }[]>({
    queryKey: ['egresos-cat', obraId],
    queryFn: () => api.get(`/accounting/obras/${obraId}/egresos/por-categoria`).then(r => r.data),
    enabled: !!obraId,
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.post(`/accounting/obras/${obraId}/egresos`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['egresos', obraId] });
      queryClient.invalidateQueries({ queryKey: ['egresos-cat', obraId] });
      setShowModal(false);
      setForm({ categoria: 'material', monto: '', fecha: new Date().toISOString().split('T')[0], proveedor: '', numero_factura: '', descripcion: '', pagado: false });
    },
    onError: (err: any) => alert('Error: ' + (err.response?.data?.message || err.message)),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obraId) return alert('Selecciona una obra primero.');
    createMutation.mutate({ ...form, monto: parseFloat(form.monto) });
  };

  const total = (egresos ?? []).reduce((s, e) => s + Number(e.monto), 0);
  const pendientes = (egresos ?? []).filter(e => !e.pagado).reduce((s, e) => s + Number(e.monto), 0);

  const chartData = (porCategoria ?? []).map(c => ({
    name: CAT_LABELS[c.categoria as CategoriaEgreso] ?? c.categoria,
    total: Number(c.total),
    key: c.categoria as CategoriaEgreso,
  }));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
          <TrendingDown size={22} color="#ef4444" /> Egresos por Obra
        </h2>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => { if (!obraId) return alert('Selecciona una obra.'); setShowModal(true); }}>
          <Plus size={16} /> Registrar Egreso
        </button>
      </div>

      {/* Selector de obra */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'block' }}>Obra / Proyecto</label>
        <select value={obraId} onChange={e => setObraId(e.target.value)} style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13, minWidth: 300 }}>
          <option value="">— Selecciona una obra —</option>
          {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* KPIs */}
      {obraId && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Total Egresos Acumulados</div>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pagados</div>
            <div className="stat-value success">${(total - pendientes).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pendientes de Pago</div>
            <div className="stat-value" style={{ color: 'var(--danger)' }}>${pendientes.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
        </div>
      )}

      {/* Gráfica por categoría */}
      {obraId && chartData.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title">Egresos por Categoría</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString('es-AR')}`} contentStyle={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="total" name="Monto" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={CAT_COLORS[entry.key] ?? '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabla */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Categoría</th><th>Proveedor</th><th>Factura</th><th>Descripción</th><th>Fecha</th><th>Pagado</th><th style={{ textAlign: 'right' }}>Monto (ARS)</th></tr>
            </thead>
            <tbody>
              {!obraId && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Selecciona una obra para ver sus egresos.</td></tr>}
              {isLoading && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando egresos...</td></tr>}
              {(egresos ?? []).map((e: IEgreso) => (
                <tr key={e.id}>
                  <td><span className="badge badge-blue" style={{ background: CAT_COLORS[e.categoria] + '22', color: CAT_COLORS[e.categoria], border: `1px solid ${CAT_COLORS[e.categoria]}44` }}>{CAT_LABELS[e.categoria] ?? e.categoria}</span></td>
                  <td>{e.proveedor || '—'}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{e.numero_factura || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{e.descripcion || '—'}</td>
                  <td>{e.fecha ? new Date(e.fecha).toLocaleDateString('es-AR') : '—'}</td>
                  <td><span className={`badge ${e.pagado ? 'badge-green' : 'badge-gray'}`}>{e.pagado ? 'Sí' : 'No'}</span></td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--danger)' }}>${Number(e.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {obraId && !isLoading && !(egresos ?? []).length && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Sin egresos registrados para esta obra.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Registro */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card" style={{ width: '100%', maxWidth: 500, margin: 0, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>📤 Registrar Egreso</h3>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Categoría</label>
                  <select value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value as CategoriaEgreso }))} style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }}>
                    <option value="material">Material</option>
                    <option value="mano_de_obra">Mano de Obra</option>
                    <option value="subcontrato">Subcontrato</option>
                    <option value="equipo">Equipo</option>
                    <option value="gasto_general">Gasto General</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Monto (ARS)</label>
                  <input required type="number" step="0.01" min="0" value={form.monto} onChange={e => setForm(p => ({ ...p, monto: e.target.value }))} placeholder="25,000" style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Proveedor</label>
                  <input type="text" value={form.proveedor} onChange={e => setForm(p => ({ ...p, proveedor: e.target.value }))} placeholder="Nombre del proveedor" style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>No. Factura</label>
                  <input type="text" value={form.numero_factura} onChange={e => setForm(p => ({ ...p, numero_factura: e.target.value }))} placeholder="e.g. FACT-001" style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Fecha</label>
                <input required type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Descripción</label>
                <textarea rows={2} value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} placeholder="Concepto del egreso..." style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" id="pagado" checked={form.pagado} onChange={e => setForm(p => ({ ...p, pagado: e.target.checked }))} />
                <label htmlFor="pagado" style={{ fontSize: 13, cursor: 'pointer' }}>Marcar como Pagado</label>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" disabled={createMutation.isPending} className="btn btn-primary">{createMutation.isPending ? 'Guardando...' : 'Guardar Egreso'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
