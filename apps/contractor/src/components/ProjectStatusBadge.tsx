import React from 'react';
import { Tag } from 'antd';

export type ProjectState = 'draft' | 'in_progress' | 'done' | 'cancelled';

const stateConfig: Record<ProjectState, { color: string; label: string }> = {
  draft: { color: 'default', label: 'Borrador (Diseño)' },
  in_progress: { color: 'processing', label: 'En Ejecución' },
  done: { color: 'success', label: 'Entregado' },
  cancelled: { color: 'error', label: 'Cancelado' },
};

export const ProjectStatusBadge = ({ state }: { state: ProjectState }) => {
  const config = stateConfig[state] || stateConfig.draft;
  return <Tag color={config.color}>{config.label}</Tag>;
};
