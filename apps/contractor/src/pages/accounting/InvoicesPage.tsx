import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { FileText, Plus, TrendingUp } from 'lucide-react';

type TipoIngreso = 'anticipo' | 'certificado' | 'cobro' | 'adicional' | 'redeterminacion' | 'fondo_de_reparo';

interface IIngreso {
  id: number;
  tipo: TipoIngreso;
  monto: number;
  fecha: string;
  descripcion?: string;
  numero_comprobante?: string;
}

interface IProject { id: number; name: string; }

const TIPO_LABELS: Record<TipoIngreso, string> = {
  anticipo: 'Anticipo financiero',
  certificado: 'Certificado de obra',
  cobro: 'Cobro',
  adicional: 'Trabajo adicional',
  redeterminacion: 'Redeterminación de precios',
  fondo_de_reparo: 'Fondo de reparo',
};

const TIPO_COLORS: Record<TipoIngreso, string> = {
  anticipo: 'badge-blue',
  certificado: 'badge-green',
  cobro: 'badge-blue',
  adicional: 'badge-green',
  redeterminacion: 'badge-gray',
  fondo_de_reparo: 'badge-gray',
};

export const InvoicesPage = () => {
  const queryClient = useQueryClient();
  const [obraId, setObraId] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    tipo: 'cobro' as TipoIngreso,
    monto: '',
    fecha: new Date().toISOString().split('T')[0],
    descripcion: '',
    numero_comprobante: '',
  });

  const { data: projects } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => api.get('/project/projects').then(r => r.data),
  });

  const { data: ingresos, isLoading } = useQuery<IIngreso[]>({
    queryKey: ['ingresos', obraId],
    queryFn: () => api.get(`/accounting/obras/${obraId}/ingresos`).then(r => r.data),
    enabled: !!obraId,
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.post(`/accounting/obras/${obraId}/ingresos`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ingresos', obraId] });
      setShowModal(false);
      setForm({ tipo: 'cobro', monto: '', fecha: new Date().toISOString().split('T')[0], descripcion: '', numero_comprobante: '' });
    },
    onError: (err: any) => alert('Error: ' + (err.response?.data?.message || err.message)),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obraId) return alert('Selecciona una obra primero.');
    createMutation.mutate({ ...form, monto: parseFloat(form.monto) });
  };

  const total = (ingresos ?? []).reduce((s, i) => s + Number(i.monto), 0);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
          <TrendingUp size={22} color="#6366f1" /> Ingresos por Obra
        </h2>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => { if (!obraId) return alert('Selecciona una obra.'); setShowModal(true); }}>
          <Plus size={16} /> Registrar Ingreso
        </button>
      </div>

      {/* Selector de obra */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <label style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'block' }}>Obra / Proyecto</label>
        <select
          value={obraId}
          onChange={e => setObraId(e.target.value)}
          style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13, minWidth: 300 }}
        >
          <option value="">— Selecciona una obra —</option>
          {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* KPI */}
      {obraId && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Total Ingresos Acumulados</div>
            <div className="stat-value success">${total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Anticipos</div>
            <div className="stat-value">${(ingresos ?? []).filter(i => i.tipo === 'anticipo').reduce((s, i) => s + Number(i.monto), 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cobros / Valuaciones</div>
            <div className="stat-value accent">${(ingresos ?? []).filter(i => i.tipo === 'cobro').reduce((s, i) => s + Number(i.monto), 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Tipo</th><th>Descripción</th><th>Comprobante</th><th>Fecha</th><th style={{ textAlign: 'right' }}>Monto (ARS)</th></tr>
            </thead>
            <tbody>
              {!obraId && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Selecciona una obra para ver sus ingresos.</td></tr>}
              {isLoading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Cargando ingresos...</td></tr>}
              {(ingresos ?? []).map((i: IIngreso) => (
                <tr key={i.id}>
                  <td><span className={`badge ${TIPO_COLORS[i.tipo]}`}>{TIPO_LABELS[i.tipo] ?? i.tipo}</span></td>
                  <td style={{ color: 'var(--text-primary)' }}>{i.descripcion || '—'}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{i.numero_comprobante || '—'}</td>
                  <td>{i.fecha ? new Date(i.fecha).toLocaleDateString('es-AR') : '—'}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>${Number(i.monto).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {obraId && !isLoading && !(ingresos ?? []).length && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Sin ingresos registrados para esta obra.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Registro */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div className="card" style={{ width: '100%', maxWidth: 460, margin: 0, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>💰 Registrar Ingreso</h3>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Tipo de Ingreso</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value as TipoIngreso }))} style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }}>
                  <option value="anticipo">Anticipo financiero</option>
                    <option value="certificado">Certificado de obra</option>
                    <option value="cobro">Cobro</option>
                    <option value="adicional">Trabajo adicional</option>
                    <option value="redeterminacion">Redeterminación de precios</option>
                    <option value="fondo_de_reparo">Fondo de reparo</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Monto (ARS)</label>
                  <input required type="number" step="0.01" min="0" value={form.monto} onChange={e => setForm(p => ({ ...p, monto: e.target.value }))} placeholder="50,000" style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Fecha</label>
                <input required type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>No. Comprobante / Estimación</label>
                <input type="text" value={form.numero_comprobante} onChange={e => setForm(p => ({ ...p, numero_comprobante: e.target.value }))} placeholder="e.g. EST-003, CXC-001" style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13 }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Descripción</label>
                <textarea rows={3} value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} placeholder="Concepto del cobro..." style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: 13, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">Cancelar</button>
                <button type="submit" disabled={createMutation.isPending} className="btn btn-primary">{createMutation.isPending ? 'Guardando...' : 'Guardar Ingreso'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
