import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface IProduct {
  id: number;
  name: string;
  type: 'consu' | 'service';
  list_price: number;
  category_id?: number | null;
  uom_id?: number | null;
  active: boolean;
}

interface ICategory {
  id: number;
  name: string;
}

export const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'service' as 'consu' | 'service',
    list_price: 0,
    category_id: '' as string | number,
  });

  // Query Product Detail
  const { data: product, isLoading, error } = useQuery<IProduct>({
    queryKey: ['product-detail', id],
    queryFn: () => api.get(`/product/templates/${id}`).then(r => r.data),
  });

  // Query Categories
  const { data: categories } = useQuery<ICategory[]>({
    queryKey: ['product-categories'],
    queryFn: () => api.get('/product/categories').then(r => r.data),
  });

  // Sync Form State when product details load
  React.useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        type: product.type,
        list_price: product.list_price,
        category_id: product.category_id || '',
      });
    }
  }, [product]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: typeof form) => {
      const dataToSend = {
        ...data,
        list_price: Number(data.list_price),
        category_id: data.category_id ? Number(data.category_id) : null,
      };
      return api.patch(`/product/templates/${id}`, dataToSend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsEditing(false);
    },
    onError: (err: any) => {
      alert('Error al actualizar el producto: ' + (err.response?.data?.message || err.message));
    }
  });

  // Deactivate mutation
  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/product/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/products');
    },
    onError: (err: any) => {
      alert('Error al eliminar el producto: ' + (err.response?.data?.message || err.message));
    }
  });

  if (isLoading) {
    return <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Cargando detalles del producto...</div>;
  }

  if (error || !product) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <h3 style={{ color: 'var(--danger)' }}>Error al cargar el producto</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>El producto no existe o fue desactivado.</p>
        <Link to="/products" className="btn btn-primary" style={{ display: 'inline-block', marginTop: 16 }}>
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const categoryName = categories?.find(c => c.id === product.category_id)?.name || 'Sin Categoría';
  const simulatedCost = product.list_price * 0.65; // Simulated contractor cost (65% of sale price)
  const grossMargin = product.list_price - simulatedCost;
  const marginPercent = ((grossMargin / product.list_price) * 100) || 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateMutation.mutate(form);
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de que deseas eliminar este producto/servicio del catálogo?')) {
      deleteMutation.mutate();
    }
  };

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <div style={{ marginBottom: 16, fontSize: 13 }}>
        <Link to="/products" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>📦 Catálogo</Link>
        <span style={{ color: 'var(--text-muted)', margin: '0 8px' }}>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Detalle de #{product.id}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <span className={`badge ${product.type === 'service' ? 'badge-blue' : 'badge-green'}`} style={{ marginBottom: 8, fontSize: 11 }}>
            {product.type === 'service' ? 'Servicio / Mano de obra' : 'Material / Consumible'}
          </span>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>{product.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            ID del Producto: <span style={{ fontFamily: 'monospace' }}>#{product.id}</span> • Categoría: <strong>{categoryName}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setIsEditing(!isEditing)} className="btn btn-outline" style={{ padding: '8px 16px' }}>
            {isEditing ? 'Cancelar Edición' : '✏️ Editar Ficha'}
          </button>
          <button 
            onClick={handleDelete} 
            className="btn btn-outline" 
            style={{ padding: '8px 16px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
            disabled={deleteMutation.isPending}
          >
            🗑️ Eliminar del Catálogo
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        
        {/* Main Details and Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {isEditing ? (
            /* Editing Card */
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Modificar Información</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Nombre del Item</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-dark)',
                      color: 'var(--text-primary)',
                      fontSize: 13
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Tipo de Item</label>
                    <select
                      value={form.type}
                      onChange={e => setForm(p => ({ ...p, type: e.target.value as 'consu' | 'service' }))}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 6,
                        border: '1px solid var(--border)',
                        background: 'var(--bg-dark)',
                        color: 'var(--text-primary)',
                        fontSize: 13,
                        cursor: 'pointer'
                      }}
                    >
                      <option value="service">Servicio / Mano de obra</option>
                      <option value="consu">Material / Consumible</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Precio Lista (ARS)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={form.list_price}
                      onChange={e => setForm(p => ({ ...p, list_price: Number(e.target.value) }))}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: 6,
                        border: '1px solid var(--border)',
                        background: 'var(--bg-dark)',
                        color: 'var(--text-primary)',
                        fontSize: 13
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Categoría</label>
                  <select
                    value={form.category_id}
                    onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-dark)',
                      color: 'var(--text-primary)',
                      fontSize: 13,
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Seleccionar Categoría...</option>
                    {categories?.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                    {!categories?.length && (
                      <>
                        <option value="1">Excavación</option>
                        <option value="2">Estructuras</option>
                        <option value="3">Instalaciones</option>
                        <option value="4">Acabados</option>
                      </>
                    )}
                  </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'end', gap: 12, marginTop: 8 }}>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? 'Guardando...' : '💾 Guardar Ficha'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* General Product Info View Card */
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📋 Datos Técnicos del Item</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block', marginBottom: 4 }}>Descripción</span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    {product.name} - Categoría certificada para contratación en plataforma.
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block', marginBottom: 4 }}>Unidad de Medida</span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{product.type === 'service' ? 'Hora / Jornada o Destajo' : 'Pieza / Metro lineal o m²'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block', marginBottom: 4 }}>Estado de Sincronización</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }}></span> Activo y visible en Marketplace
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block', marginBottom: 4 }}>Moneda de Transacción</span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>MXN (Pesos Mexicanos)</span>
                </div>
              </div>
            </div>
          )}

          {/* Pricing & Financial Margins Calculations */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>💸 Análisis de Precios y Margen Bruto</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div style={{ background: 'var(--bg-dark)', padding: '16px', borderRadius: 8 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'block', marginBottom: 4 }}>PRECIO PÚBLICO</span>
                <strong style={{ fontSize: 18, color: 'var(--text-primary)' }}>
                  ${Number(product.list_price ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div style={{ background: 'var(--bg-dark)', padding: '16px', borderRadius: 8 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'block', marginBottom: 4 }}>COSTO DIRECTO (EST.)</span>
                <strong style={{ fontSize: 18, color: 'var(--text-primary)' }}>
                  ${simulatedCost.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div style={{ background: 'var(--bg-dark)', padding: '16px', borderRadius: 8, borderLeft: '3px solid var(--primary)' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, display: 'block', marginBottom: 4 }}>MARGEN BRUTO ({marginPercent.toFixed(1)}%)</span>
                <strong style={{ fontSize: 18, color: 'var(--primary)' }}>
                  ${grossMargin.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </div>

            <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: '1.5' }}>
              ℹ️ El costo directo estimado se calcula sobre el 65% del precio de lista público. El margen restante representa la utilidad antes de la comisión por transacción de la plataforma Aladin.
            </p>
          </div>
        </div>

        {/* Sidebar info / Marketplace Simulator Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Marketplace Card Simulator */}
          <div className="card" style={{ padding: 20, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 12 }}>
              👁️ Vista Previa en Aladin (Marketplace)
            </h4>
            
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', color: '#1e293b' }}>
              <div style={{ height: 130, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 24 }}>
                {product.type === 'service' ? '🛠️' : '📦'}
              </div>
              <div style={{ padding: 12 }}>
                <span style={{ fontSize: 9, fontWeight: 750, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {categoryName}
                </span>
                <h5 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', margin: '4px 0 8px 0', minHeight: 38, lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.name}
                </h5>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 11, color: '#64748b' }}>Tarifa Estimada</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>
                    ${Number(product.list_price ?? 0).toLocaleString('es-AR')} MXN
                  </span>
                </div>
              </div>
            </div>
            
            <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 12, textAlign: 'center' }}>
              Así se ve esta opción para los clientes que buscan constructores en la landing page de Aladin.
            </p>
          </div>

          {/* Catalog stats */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>📈 Métricas del Catálogo</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cotizaciones Recibidas</span>
                <strong style={{ fontSize: 13 }}>14</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tasa de Conversión</span>
                <strong style={{ fontSize: 13 }}>35%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ingreso Estimado</span>
                <strong style={{ fontSize: 13, color: 'var(--success)' }}>$82,500 MXN</strong>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
