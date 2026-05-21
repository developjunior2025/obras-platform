import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { CategoriesSettings } from './CategoriesSettings';

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'finance' | 'security' | 'categories'>('general');
  const [form, setForm] = useState({
    platformName: 'Obras Platform',
    supportEmail: 'soporte@obrasplatform.com',
    defaultCommission: 5.0,
    stripePublicKey: 'pk_test_51N...',
    stripeSecretKey: 'sk_test_51N...',
    speiEndpoint: 'https://api.spei-mock.mx/v1',
    allowContractorSelfRegister: true,
    maintenanceMode: false,
  });
  const [saveSuccess, setSaveSuccess] = useState('');

  // Fetch settings from API
  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/admin/settings').then(r => r.data),
  });

  React.useEffect(() => {
    if (settingsData) {
      setForm(prev => ({
        ...prev,
        defaultCommission: settingsData.default_commission_pct ?? 5.0,
      }));
    }
  }, [settingsData]);

  const saveMutation = useMutation({
    mutationFn: async (updatedData: typeof form) => {
      return api.patch('/admin/settings', {
        default_commission_pct: Number(updatedData.defaultCommission)
      });
    },
    onSuccess: () => {
      setSaveSuccess('¡Configuración guardada exitosamente!');
      setTimeout(() => setSaveSuccess(''), 3000);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div>
          <h2>⚙️ Configuración Global del Sistema</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Ajusta los parámetros generales, comisiones de retiros, pasarelas de pago y seguridad de la plataforma.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {/* settings navigation tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--bg-sidebar)' }}>
          {(['general', 'finance', 'security', 'categories'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: '14px 20px',
                border: 'none',
                background: activeTab === tab ? 'var(--bg-card)' : 'transparent',
                borderBottom: activeTab === tab ? '2px solid var(--accent)' : 'none',
                color: activeTab === tab ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: activeTab === tab ? 600 : 500,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
            >
              {tab === 'general' && '🌎 General'}
              {tab === 'finance' && '💳 Finanzas y Comisiones'}
              {tab === 'security' && '🔒 Seguridad y Permisos'}
              {tab === 'categories' && '🏷️ Categorías (Obras)'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 24 }}>
          {activeTab === 'general' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Nombre de la Plataforma
                </label>
                <input
                  type="text"
                  value={form.platformName}
                  onChange={e => setForm(prev => ({ ...prev, platformName: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-dark)',
                    color: 'var(--text-primary)',
                    fontSize: 13
                  }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Correo de Soporte Técnico
                </label>
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={e => setForm(prev => ({ ...prev, supportEmail: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-dark)',
                    color: 'var(--text-primary)',
                    fontSize: 13
                  }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Moneda Base
                </label>
                <select
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-dark)',
                    color: 'var(--text-primary)',
                    fontSize: 13
                  }}
                  disabled
                >
                  <option value="MXN">MXN - Peso Mexicano ($)</option>
                  <option value="USD">USD - Dólar Estadounidense ($)</option>
                </select>
                <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>
                  La moneda predeterminada para cotizaciones y transacciones del marketplace.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'finance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Porcentaje de Comisión del Sistema (%)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={form.defaultCommission}
                    onChange={e => setForm(prev => ({ ...prev, defaultCommission: Number(e.target.value) }))}
                    style={{
                      width: 120,
                      padding: '10px',
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-dark)',
                      color: 'var(--text-primary)',
                      fontSize: 13
                    }}
                    required
                  />
                  <span style={{ fontWeight: 600, fontSize: 14 }}>%</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 6 }}>
                  Esta comisión se descontará automáticamente de las solicitudes de retiro (payouts) y pagos hechos a contratistas por medio de la plataforma.
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>
                  Integración Stripe (Mercado y Pagos de Clientes)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      Public Key (Test)
                    </label>
                    <input
                      type="text"
                      value={form.stripePublicKey}
                      onChange={e => setForm(prev => ({ ...prev, stripePublicKey: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 6,
                        border: '1px solid var(--border)',
                        background: 'var(--bg-dark)',
                        color: 'var(--text-primary)',
                        fontSize: 12,
                        fontFamily: 'monospace'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                      Secret Key (Test)
                    </label>
                    <input
                      type="password"
                      value={form.stripeSecretKey}
                      onChange={e => setForm(prev => ({ ...prev, stripeSecretKey: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 6,
                        border: '1px solid var(--border)',
                        background: 'var(--bg-dark)',
                        color: 'var(--text-primary)',
                        fontSize: 12,
                        fontFamily: 'monospace'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Servidor de Enlace SPEI (Retiros Contratistas)
                </label>
                <input
                  type="text"
                  value={form.speiEndpoint}
                  onChange={e => setForm(prev => ({ ...prev, speiEndpoint: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-dark)',
                    color: 'var(--text-primary)',
                    fontSize: 12,
                    fontFamily: 'monospace'
                  }}
                />
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 13, color: 'var(--text-primary)' }}>
                    Permitir Auto-Registro de Contratistas
                  </strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Permite a los contratistas registrarse sin invitación manual. Requerirán aprobación KYC igualmente.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.allowContractorSelfRegister}
                  onChange={e => setForm(prev => ({ ...prev, allowContractorSelfRegister: e.target.checked }))}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid var(--border)' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 13, color: 'var(--danger)' }}>
                    Modo Mantenimiento Global
                  </strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Desactiva el marketplace y los portales para usuarios comunes. Solo administradores podrán ingresar.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.maintenanceMode}
                  onChange={e => setForm(prev => ({ ...prev, maintenanceMode: e.target.checked }))}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
              </div>
            </div>
          )}

          {activeTab === 'categories' && <CategoriesSettings />}

          {/* footer buttons */}
          {activeTab !== 'categories' && (
          <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {saveSuccess ? (
              <span style={{ color: 'var(--success)', fontSize: 13, fontWeight: 500 }}>
                {saveSuccess}
              </span>
            ) : <span />}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saveMutation.isPending}
              style={{ padding: '10px 24px', fontWeight: 600 }}
            >
              {saveMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
          )}
        </form>
      </div>
    </div>
  );
};
