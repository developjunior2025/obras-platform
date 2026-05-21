import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { UserRoleCard } from '../../components/UserRoleCard';
import { PermissionMatrix } from '../../components/PermissionMatrix';

interface ITeamUser {
  id: number;
  name: string;
  email: string;
  active: boolean;
  role: string;
  groups: { name: string }[];
}

export const TeamPage = () => {
  const { data: users, isLoading, error } = useQuery<ITeamUser[]>({
    queryKey: ['team-users'],
    queryFn: () => api.get('/res/users').then(r => r.data),
  });

  return (
    <div>
      <div className="page-header">
        <h2>👥 Equipo y Roles</h2>
        <button className="btn btn-primary">+ Invitar Usuario</button>
      </div>

      {isLoading && (
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
          Cargando equipo...
        </div>
      )}

      {error && (
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--danger)', fontSize: 13 }}>
          Error al cargar el equipo. Verifica tu conexión con el servidor.
        </div>
      )}

      {!isLoading && !error && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
          {(users ?? []).length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: 24 }}>
              No hay usuarios registrados en el sistema.
            </div>
          ) : (
            (users ?? []).map(u => (
              <UserRoleCard
                key={u.id}
                user={u}
                onEdit={id => console.log('edit', id)}
                onResetPassword={id => console.log('reset', id)}
                onDelete={id => console.log('delete', id)}
              />
            ))
          )}
        </div>
      )}

      <div className="card">
        <div className="card-title">⚙️ Editor de Permisos por Rol</div>
        <PermissionMatrix />
      </div>
    </div>
  );
};
