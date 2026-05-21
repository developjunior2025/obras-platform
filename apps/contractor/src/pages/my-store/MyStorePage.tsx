import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface IProfile {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  vat: string | null;
  street: string | null;
  city: string | null;
  category: string | null;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  rating_avg: number;
  review_count: number;
}

export const MyStorePage = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Form State
  const [form, setForm] = useState({
    name: '',
    category: 'Excavación',
    city: 'CABA',
    street: '',
    phone: '',
    image_url: '',
    description: '',
    latitude: -34.6037,
    longitude: -58.3816,
  });

  // Query Profile Details
  const { data: profile, isLoading, error } = useQuery<IProfile>({
    queryKey: ['contractor-profile'],
    queryFn: () => api.get('/res/users/profile').then(r => r.data),
  });

  // Update Form State when profile data is fetched
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        category: profile.category || 'Excavación',
        city: profile.city || 'CABA',
        street: profile.street || '',
        phone: profile.phone || '',
        image_url: profile.image_url || '',
        description: profile.description || '',
        latitude: profile.latitude ? Number(profile.latitude) : -34.6037,
        longitude: profile.longitude ? Number(profile.longitude) : -58.3816,
      });
    }
  }, [profile]);

  // Mutation to update profile
  const updateMutation = useMutation({
    mutationFn: (data: typeof form) => api.patch('/res/users/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-profile'] });
      setSuccessMsg('¡Los datos de tu tienda se actualizaron con éxito!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setSuccessMsg(''), 5000);
    },
    onError: (err: any) => {
      alert('Error al actualizar el perfil: ' + (err.response?.data?.message || err.message));
    }
  });

  // File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const response = await api.post('/res/users/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (response.data && response.data.url) {
        setForm(prev => ({ ...prev, image_url: response.data.url }));
      }
    } catch (err: any) {
      alert('Error al subir la imagen: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploading(false);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateMutation.mutate(form);
  };

  const categories = ['Excavación', 'Estructuras', 'Instalaciones', 'Acabados', 'Construcción'];
  const cities = ['CABA', 'Córdoba', 'Rosario', 'Mendoza', 'Tucumán', 'La Plata', 'Mar del Plata', 'Salta', 'Santa Fe', 'San Juan'];

  if (isLoading) {
    return <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Cargando datos de tu tienda...</div>;
  }

  if (error) {
    return (
      <div className="card" style={{ padding: 32, textAlign: 'center', borderColor: 'var(--danger)' }}>
        <h3 style={{ color: 'var(--danger)' }}>Error al cargar</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>
          No pudimos conectar con el servidor para obtener los datos de perfil. Verifica que la API esté activa.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', paddingBottom: 48 }}>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <h2>🛍️ Mi Tienda y Perfil de Marketplace</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
          Personaliza la información pública de tu empresa. Estos datos alimentarán directamente tu perfil y geolocalización en el Marketplace.
        </p>
      </div>

      {successMsg && (
        <div style={{
          padding: '12px 16px',
          background: 'rgba(22, 163, 74, 0.1)',
          border: '1px solid var(--success)',
          color: 'var(--success)',
          borderRadius: 8,
          marginBottom: 20,
          fontSize: 14,
          fontWeight: 600,
          textAlign: 'left'
        }}>
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Vista Previa Card */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{
            height: 200,
            background: form.image_url ? `url(${form.image_url}) center/cover no-repeat` : 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
            position: 'relative'
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.75))',
              display: 'flex',
              alignItems: 'end',
              padding: 24
            }}>
              <div>
                <span style={{
                  fontSize: 10,
                  background: 'var(--accent)',
                  color: 'white',
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 20,
                  textTransform: 'uppercase'
                }}>
                  {form.category}
                </span>
                <h3 style={{ color: 'white', fontSize: 24, fontWeight: 700, margin: '6px 0 2px' }}>
                  {form.name || 'Nombre de tu Empresa'}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                  📍 {form.street ? `${form.street}, ` : ''}{form.city}
                </p>
              </div>
            </div>
          </div>
          <div style={{ padding: 20, background: 'var(--bg-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Calificación Promedio</div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>⭐ {profile?.rating_avg || '4.5'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Reseñas Acumuladas</div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>💬 {profile?.review_count || 0} opiniones</div>
              </div>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>Vista previa del Marketplace</span>
          </div>
        </div>

        {/* Sección de Datos de Identificación */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
            Información General
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Nombre Comercial de la Empresa
              </label>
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
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Categoría de Especialidad
              </label>
              <select
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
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
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
              Descripción Comercial (Sobre la Empresa)
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Presenta tu catálogo, experiencia y tipo de obras que realizas..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--bg-dark)',
                color: 'var(--text-primary)',
                fontSize: 13,
                resize: 'vertical'
              }}
            />
          </div>

          {/* Subida de Imagen */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
              Foto de Portada del Marketplace
            </label>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              style={{ display: 'none' }}
            />

            <div 
              onClick={triggerFileSelect}
              style={{
                border: '2px dashed var(--border)',
                borderRadius: 12,
                padding: '30px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                background: 'var(--bg-dark)',
                transition: 'all 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              {form.image_url ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img 
                    src={form.image_url} 
                    alt="Upload preview" 
                    style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} 
                  />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Imagen cargada con éxito</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Haz clic aquí para cambiar la imagen</div>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 24 }}>🖼️</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {isUploading ? 'Subiendo archivo...' : 'Haz clic para seleccionar o subir una imagen'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Formatos soportados: PNG, JPG, JPEG, GIF
                  </div>
                </>
              )}
            </div>

            {/* URL input fallback for advance users */}
            <div style={{ marginTop: 12 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                O pega una URL directa de imagen (opcional):
              </label>
              <input
                type="url"
                value={form.image_url}
                onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))}
                placeholder="https://ejemplo.com/imagen.jpg"
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-dark)',
                  color: 'var(--text-primary)',
                  fontSize: 12
                }}
              />
            </div>
          </div>
        </div>

        {/* Sección de Ubicación y Coordenadas */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
            Ubicación y Geolocalización (Google Maps)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Ciudad Base
              </label>
              <select
                value={form.city}
                onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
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
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Dirección Física (Calle y Número)
              </label>
              <input
                type="text"
                value={form.street}
                onChange={e => setForm(p => ({ ...p, street: e.target.value }))}
                placeholder="e.g. Av. Paseo de la Reforma 250"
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Latitud (Coordenada GPS)
              </label>
              <input
                type="number"
                step="0.000001"
                value={form.latitude}
                onChange={e => setForm(p => ({ ...p, latitude: Number(e.target.value) }))}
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
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Longitud (Coordenada GPS)
              </label>
              <input
                type="number"
                step="0.000001"
                value={form.longitude}
                onChange={e => setForm(p => ({ ...p, longitude: Number(e.target.value) }))}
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
          <p style={{ color: 'var(--text-muted)', fontSize: 11 }}>
              Coordenadas decimales para posicionar tu marcador en el mapa. En Argentina: latitud negativa (ej. -34.6037), longitud negativa (ej. -58.3816).
          </p>
        </div>

        {/* Botón de Envío */}
        <div style={{ display: 'flex', justifyContent: 'end' }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '12px 24px', fontSize: 14, fontWeight: 600 }}
            disabled={updateMutation.isPending || isUploading}
          >
            {updateMutation.isPending ? 'Guardando Perfil...' : '💾 Guardar Datos del Perfil'}
          </button>
        </div>
      </form>
    </div>
  );
};
