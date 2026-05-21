import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const FiscalPage = () => {
  const { data: vatSummary } = useQuery({ queryKey: ['vat'], queryFn: () => api.get('/fiscal/vat').then(r => r.data) });

  return (
    <div>
      <div className="page-header">
        <h2>🧾 Fiscal / AFIP</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline">Generar Factura electrónica</button>
          <button className="btn btn-primary">⬇ Descargar XML / PDF</button>
        </div>
      </div>

      {/* IVA Summary — Argentina: 21% / 10.5% construcción */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">IVA Débito Fiscal (21%)</div>
          <div className="stat-value accent">${Number(vatSummary?.vat_transferred ?? 0).toLocaleString('es-AR')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">IVA Crédito Fiscal</div>
          <div className="stat-value">${Number(vatSummary?.vat_creditable ?? 0).toLocaleString('es-AR')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">IVA a Ingresar (AFIP)</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>${Number(vatSummary?.difference ?? 0).toLocaleString('es-AR')}</div>
        </div>
      </div>

      {/* Tipos de comprobante argentinos */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title">Tipos de Comprobante AFIP</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { tipo: 'Factura A', desc: 'Responsable Inscripto → RI', color: '#6366f1' },
            { tipo: 'Factura B', desc: 'RI → Consumidor Final / Monotrib.', color: '#10b981' },
            { tipo: 'Factura C', desc: 'Monotributista', color: '#f59e0b' },
            { tipo: 'Nota de Crédito', desc: 'Corrección / Devolución', color: '#3b82f6' },
            { tipo: 'Nota de Débito', desc: 'Ajuste por diferencia', color: '#ef4444' },
            { tipo: 'Remito', desc: 'Traslado de materiales de obra', color: '#8b5cf6' },
          ].map(item => (
            <div key={item.tipo} style={{ padding: '14px 16px', borderRadius: 8, border: `1px solid ${item.color}33`, background: `${item.color}11` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.tipo}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Cola de comprobantes */}
      <div className="card">
        <div className="card-title">Cola de Facturación Electrónica (AFIP)</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th><input type="checkbox" /></th><th>Comprobante</th><th>Tipo</th><th>Cliente / Razón Social</th><th>CUIT</th><th>Total (ARS)</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>🧾</div>
                  Sin comprobantes pendientes de emitir.<br />
                  <span style={{ fontSize: 12 }}>Los certificados de obra aprobados aparecerán aquí para facturar ante AFIP.</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Info AFIP */}
      <div className="card" style={{ marginTop: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Alícuota IVA Construcción</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>10,5% obras / 21% materiales</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Ingresos Brutos (IIBB)</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Varía por provincia (CABA: 3%)</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Fondo de reparo</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>5–10% retenido hasta recepción</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Autoridad fiscal</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>AFIP — afip.gob.ar</div>
          </div>
        </div>
      </div>
    </div>
  );
};
