import React, { useState } from 'react';
import { Table, Checkbox } from 'antd';

const modules = [
  { key: 'project', label: 'Proyectos y Obras' },
  { key: 'accounting', label: 'Contabilidad' },
  { key: 'purchase', label: 'Compras' },
  { key: 'treasury', label: 'Tesorería' },
];

const actions = ['read', 'create', 'update', 'delete', 'approve'];

export const PermissionMatrix = ({ initialPermissions = [], onChange }: any) => {
  const [permissions, setPermissions] = useState<string[]>(initialPermissions);

  const handleCheck = (mod: string, action: string, checked: boolean) => {
    const key = `${mod}.${action}`;
    const newPerms = checked 
      ? [...permissions, key] 
      : permissions.filter(p => p !== key);
    
    setPermissions(newPerms);
    if (onChange) onChange(newPerms);
  };

  const columns = [
    { title: 'Módulo', dataIndex: 'moduleName', key: 'moduleName' },
    ...actions.map(action => ({
      title: action.charAt(0).toUpperCase() + action.slice(1),
      dataIndex: action,
      key: action,
      render: (_: any, record: any) => (
        <Checkbox 
          checked={permissions.includes(`${record.key}.${action}`)}
          onChange={(e) => handleCheck(record.key, action, e.target.checked)}
        />
      ),
    }))
  ];

  const data = modules.map(m => ({ key: m.key, moduleName: m.label }));

  return <Table columns={columns} dataSource={data} pagination={false} bordered />;
};
