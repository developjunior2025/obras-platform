import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface IProduct {
  id: number;
  name: string;
  type: 'consu' | 'service';
  list_price: number;
  category_id?: number | null;
  uom_id?: number | null;
}

interface ICategory {
  id: number;
  name: string;
}

export const ProductsPage = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);

  // Form State
  const [form, setForm] = useState({
    name: '',
    type: 'service' as 'consu' | 'service',
    list_price: 0,
    category_id: '' as string | number,
  });

  // Query Products List
  const { data: products, isLoading } = useQuery<IProduct[]>({
    queryKey: ['products'],
    queryFn: () => api.get('/product/templates').then(r => r.data),
  });

  // Query Categories
  const { data: categories } = useQuery<ICategory[]>({
    queryKey: ['product-categories'],
    queryFn: () => api.get('/product/categories').then(r => r.data),
  });

  // Create Product Mutation
  const createMutation = useMutation({
    mutationFn: (newProduct: typeof form) => {
      const dataToSend = {
        ...newProduct,
        list_price: Number(newProduct.list_price),
        category_id: newProduct.category_id ? Number(newProduct.category_id) : null,
      };
      return api.post('/product/templates', dataToSend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      alert('Error al crear el producto: ' + (err.response?.data?.message || err.message));
    }
  });

  // Update Product Mutation
  const updateMutation = useMutation({
    mutationFn: (args: { id: number; data: typeof form }) => {
      const dataToSend = {
        ...args.data,
        list_price: Number(args.data.list_price),
        category_id: args.data.category_id ? Number(args.data.category_id) : null,
      };
      return api.patch(`/product/templates/${args.id}`, dataToSend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      alert('Error al actualizar el producto: ' + (err.response?.data?.message || err.message));
    }
  });

  // Deactivate Product Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/product/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err: any) => {
      alert('Error al eliminar el producto: ' + (err.response?.data?.message || err.message));
    }
  });

  const resetForm = () => {
    setForm({
      name: '',
      type: 'service',
      list_price: 0,
      category_id: '',
    });
    setEditingProduct(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: IProduct) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      type: p.type,
      list_price: p.list_price,
      category_id: p.category_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de que deseas eliminar este producto/servicio del catálogo?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filtered = (products ?? []).filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  const typeLabel: Record<string, string> = {
    consu: 'Consumible / Material',
    service: 'Servicio / Mano de obra'
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2>📦 Catálogo de Productos y Servicios</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Administra los servicios de obra y materiales que ofrece tu empresa en el marketplace.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreate}>
          ➕ Registrar Producto / Servicio
        </button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="🔍 Buscar por nombre de producto o servicio..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: 380,
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text-primary)',
            fontSize: 13,
            outline: 'none',
            transition: 'border-color 0.15s'
          }}
        />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre del Producto / Servicio</th>
                <th>Tipo</th>
                <th>Categoría</th>
                <th>Precio Lista (ARS)</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Cargando catálogo...
                  </td>
                </tr>
              )}
              {filtered.map((p) => {
                const catName = categories?.find(c => c.id === p.category_id)?.name || 'Sin Categoría';
                return (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>#{p.id}</td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>
                      <span className={`badge ${p.type === 'service' ? 'badge-blue' : 'badge-green'}`} style={{ fontSize: 11 }}>
                        {typeLabel[p.type] ?? p.type}
                      </span>
                    </td>
                    <td>{catName}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      ${Number(p.list_price ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Link
                          to={`/products/${p.id}`}
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: 12 }}
                        >
                          Ver Ficha
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: 12 }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: 12, borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          disabled={deleteMutation.isPending}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && !filtered.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No se encontraron productos o servicios en el catálogo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation/Edit Form Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 16
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 500, margin: 0, padding: 24, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                {editingProduct ? '✏️ Editar Producto / Servicio' : '📦 Registrar Nuevo Producto / Servicio'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Nombre descriptivo del Item
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Suministro y colocación de loseta cerámica"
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                    Tipo de Item
                  </label>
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
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                    Precio de Lista (ARS)
                  </label>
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
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>
                  Categoría en Marketplace
                </label>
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

              <div style={{ display: 'flex', justifyContent: 'end', gap: 12, marginTop: 12 }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-outline"
                  style={{ padding: '8px 16px', fontSize: 13 }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: 13 }}
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
