import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface IUser {
  id: number;
  name: string;
  email: string;
  role: 'consumer' | 'contractor' | 'administrator';
  active: boolean;
  joinedDate: string;
  groups?: { name: string }[];
}

export const UsersPage = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<'all' | 'consumer' | 'contractor' | 'administrator'>('all');
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);

  const { data: users = [], isLoading } = useQuery<IUser[]>({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users').then(r => r.data),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, active }: { id: number; active: boolean }) => {
      const endpoint = active ? `/admin/users/${id}/activate` : `/admin/users/${id}/deactivate`;
      return api.patch(endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    const msg = nextStatus
      ? '¿Estás seguro de que deseas reactivar la cuenta de este usuario?'
      : '¿Estás seguro de que deseas suspender la cuenta de este usuario? No podrá iniciar sesión.';
    if (!confirm(msg)) return;
    toggleStatusMutation.mutate({ id, active: nextStatus });
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>👥 Gestión de Usuarios</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Visualiza y administra todos los accesos del ecosistema (Clientes, Contratistas y Administradores).
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 20, alignItems: 'start' }}>
        {/* main user table card */}
        <div className="card">
          {/* filters and search */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['all', 'consumer', 'contractor', 'administrator'] as const).map(role => (
                <button
                  key={role}
                  className={`btn ${selectedRole === role ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => setSelectedRole(role)}
                >
                  {role === 'all' && 'Todos'}
                  {role === 'consumer' && 'Clientes (Marketplace)'}
                  {role === 'contractor' && 'Contratistas'}
                  {role === 'administrator' && 'Administradores'}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--bg-dark)',
                color: 'var(--text-primary)',
                fontSize: 13,
                width: 250,
              }}
            />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Fecha Registro</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      No se encontraron usuarios con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.email}</div>
                        </div>
                      </td>
                      <td>
                        {user.role === 'administrator' && <span className="badge badge-red">Admin</span>}
                        {user.role === 'contractor' && <span className="badge badge-blue">Contratista</span>}
                        {user.role === 'consumer' && <span className="badge badge-gray">Cliente</span>}
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{user.joinedDate}</td>
                      <td>
                        {user.active ? (
                          <span className="badge badge-green">Activo</span>
                        ) : (
                          <span className="badge badge-red" style={{ background: 'rgba(220,38,38,0.1)' }}>Suspendido</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: 11 }}
                            onClick={() => setSelectedUser(user)}
                          >
                            Ver Detalle
                          </button>
                          <button
                            className={user.active ? 'btn btn-danger' : 'btn btn-primary'}
                            style={{
                              padding: '4px 8px',
                              fontSize: 11,
                              background: !user.active ? 'var(--success)' : undefined,
                              border: !user.active ? 'none' : undefined,
                            }}
                            onClick={() => handleToggleStatus(user.id, user.active)}
                          >
                            {user.active ? 'Suspender' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* user sidebar detail card */}
        <div className="card" style={{ position: 'sticky', top: 20 }}>
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>🔍 Ficha del Usuario</span>
            {selectedUser && (
              <button
                onClick={() => setSelectedUser(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16 }}
              >
                ✕
              </button>
            )}
          </div>
          {selectedUser ? (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                <span style={{ fontSize: 48 }}>
                  {selectedUser.role === 'administrator' ? '🛡️' : selectedUser.role === 'contractor' ? '🏗️' : '👤'}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginTop: 8, color: 'var(--text-primary)' }}>{selectedUser.name}</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>ID de Usuario: #{selectedUser.id}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                <div>
                  <strong style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11, textTransform: 'uppercase' }}>Rol en Plataforma</strong>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 500, display: 'inline-block', marginTop: 2 }}>
                    {selectedUser.role === 'administrator' && 'Administrador Global'}
                    {selectedUser.role === 'contractor' && 'Contratista de Obras / Servicios'}
                    {selectedUser.role === 'consumer' && 'Cliente Consumidor'}
                  </span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11, textTransform: 'uppercase' }}>Correo Electrónico</strong>
                  <span style={{ color: 'var(--text-primary)' }}>{selectedUser.email}</span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11, textTransform: 'uppercase' }}>Grupos / Permisos</strong>
                  <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {(selectedUser.groups ?? []).length > 0
                      ? selectedUser.groups!.map((g, i) => (
                          <span key={i} className="badge badge-gray">{g.name}</span>
                        ))
                      : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Sin grupos asignados</span>
                    }
                  </div>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11, textTransform: 'uppercase' }}>Fecha de Registro</strong>
                  <span style={{ color: 'var(--text-primary)' }}>{selectedUser.joinedDate}</span>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11, textTransform: 'uppercase' }}>Estado de Cuenta</strong>
                  <span style={{ marginTop: 2, display: 'inline-block' }}>
                    {selectedUser.active ? (
                      <span className="badge badge-green">Acceso Permitido</span>
                    ) : (
                      <span className="badge badge-red" style={{ background: 'rgba(220,38,38,0.1)' }}>Suspendido / Bloqueado</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-muted)', fontSize: 13 }}>
              Selecciona un usuario de la lista para ver su información de contacto detallada y registro de actividad.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
