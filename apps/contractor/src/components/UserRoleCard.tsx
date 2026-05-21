import React from 'react';
import { Card, Avatar, Tag, Button, Space } from 'antd';
import { EditOutlined, DeleteOutlined, KeyOutlined } from '@ant-design/icons';

interface UserRoleCardProps {
  user: {
    id: number;
    name: string;
    email: string;
    active: boolean;
    groups: { name: string }[];
  };
  onEdit?: (id: number) => void;
  onResetPassword?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export const UserRoleCard = ({ user, onEdit, onResetPassword, onDelete }: UserRoleCardProps) => {
  return (
    <Card
      style={{ width: 300, marginBottom: 16 }}
      actions={[
        <EditOutlined key="edit" onClick={() => onEdit && onEdit(user.id)} />,
        <KeyOutlined key="reset" onClick={() => onResetPassword && onResetPassword(user.id)} />,
        <DeleteOutlined key="delete" style={{ color: 'red' }} onClick={() => onDelete && onDelete(user.id)} />,
      ]}
    >
      <Card.Meta
        avatar={<Avatar>{user.name.charAt(0).toUpperCase()}</Avatar>}
        title={user.name}
        description={user.email}
      />
      <div style={{ marginTop: 16 }}>
        <Space wrap>
          {user.groups.map((g, i) => (
            <Tag color="blue" key={i}>{g.name}</Tag>
          ))}
          {!user.active && <Tag color="red">Inactivo</Tag>}
        </Space>
      </div>
    </Card>
  );
};
